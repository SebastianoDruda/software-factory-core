// One app-server thread and turn, with the same session key Kobble uses for
// the corresponding conversation.

import type { ClaudeResult, Refusal } from "./events.ts";
import { ActiveCodex } from "./codex-active.ts";
import { CodexAppServer, type Wire } from "./codex-app-server.ts";
import { checkSettings } from "./codex-check.ts";
import { changedFiles, failureOf, refusalOf, stepsOf } from "./codex-events.ts";
import { type CodexLimits, codexLimits, PROFILE } from "./codex-limits.ts";
import type { RunOptions } from "./claude.ts";
import { storedThread, storeThread } from "./codex-threads.ts";
import { hookTrust } from "./codex-hooks.ts";
import { REFUSED_NOTE } from "./own-folder.ts";
import { within, writtenInPlaces } from "./written-places.ts";

export async function runCodex(
  executable: string,
  options: RunOptions,
  threads: Map<string, string>,
  activeTurns: Map<string, ActiveCodex>,
): Promise<ClaudeResult> {
  let server: CodexAppServer | undefined;
  const sessionKey = options.session?.id;
  const active = new ActiveCodex((threadId) => {
    if (!sessionKey) return;
    threads.set(sessionKey, threadId);
    storeThread(sessionKey, threadId, options.env);
  });
  // Listed before the first wait, so a Stop finds it from the start.
  if (sessionKey) activeTurns.set(sessionKey, active);
  try {
    const limits = codexLimits(executable, options);
    await checkSettings(executable, options, limits, active);
    active.goOn();
    server = await CodexAppServer.start(executable, options, {
      spawned: (one) => {
        active.hold(one);
      },
    });
    active.goOn();
    active.threadId = await threadFor(server, limits, options, threads);
    active.goOn();
    return active.result(await turnWith(server, active, limits, options));
  } catch (error) {
    return active.result(failure(error));
  } finally {
    active.done();
    if (sessionKey && activeTurns.get(sessionKey) === active)
      activeTurns.delete(sessionKey);
    server?.close();
    // The answer comes once nothing it started runs any more.
    await server?.swept();
  }
}

async function threadFor(
  server: CodexAppServer,
  limits: CodexLimits,
  options: RunOptions,
  threads: Map<string, string>,
): Promise<string> {
  const session = options.session;
  const remembered = session?.resume
    ? (threads.get(session.id) ?? storedThread(session.id, options.env))
    : undefined;
  // What a thread gets besides Codex's own: its limits, and the trust in the
  // factory's hooks.
  const own = {
    ...(limits.profile
      ? { permissions: PROFILE }
      : { sandbox: "danger-full-access" }),
    config: { ...limits.config, ...(await hookTrust(server, options)) },
  };
  let ignored = "";
  const unlisten = server.onMessage((message) => {
    ignored ||= ignoredBy(message);
  });
  const response = remembered
    ? await server.request("thread/resume", {
        threadId: remembered,
        excludeTurns: true,
        ...own,
      })
    : await server.request("thread/start", {
        cwd: options.cwd,
        ...(options.model ? { model: options.model } : {}),
        approvalPolicy: "never",
        ...own,
      });
  unlisten();
  if (ignored)
    throw new Error(
      `This Codex leaves out a limit Kobble needs, so nothing is started: update Codex. (${ignored})`,
    );
  const thread = response.result?.thread as { id?: string } | undefined;
  if (!thread?.id) throw new Error("Codex did not return a thread id.");
  return thread.id;
}

// A warning that says a path of the profile is not understood.
function ignoredBy(message: Wire): string {
  const said = JSON.stringify(message.params ?? {});
  return /filesystem path .* will be ignored/i.test(said) ? said : "";
}

function turnWith(
  server: CodexAppServer,
  active: ActiveCodex,
  limits: CodexLimits,
  options: RunOptions,
): Promise<ClaudeResult> {
  const { threadId } = active;
  const output: Answer = { text: "" };
  const refused: Refusal[] = [];
  let completed = false;
  let timer: NodeJS.Timeout | undefined;
  let finish!: (result: ClaudeResult) => void;
  const result = new Promise<ClaudeResult>((resolve) => {
    finish = (answer) => {
      if (completed) return;
      completed = true;
      resolve(answer);
    };
  });
  const unlisten = server.onMessage((message) => {
    if (message.method === "hook/completed") {
      const one = refusalOf(message.params?.run);
      if (one) refused.push(one);
    }
    if (message.method === "item/completed") {
      written(server, active, options, message.params?.item);
      tell(options, message.params?.item, "completed");
    }
    hear(message, output, active, options, finish);
  });
  // Ended without saying the turn is over: nothing more will come.
  const unheard = server.onEnd((error) => {
    finish({ ...failure(error), text: output.text, session: threadId });
  });
  const started = beginTurn(server, threadId, limits, options).then(
    (turnId) => {
      active.turnId = turnId;
      active.interrupt();
    },
  );
  void started.catch((error: unknown) => {
    finish(failure(error));
  });
  // From when the question is sent: a Codex that never confirms ends too.
  if (options.timeLimitMs && options.timeLimitMs > 0)
    timer = timeLimit(server, active, options, output, finish);
  return result
    .then((answer) =>
      refused.length > 0 ? { ...answer, refused: [...refused] } : answer,
    )
    .finally(() => {
      unlisten();
      unheard();
      if (timer) clearTimeout(timer);
    });
}

// The answer so far, and the message its last words belong to.
type Answer = { text: string; message?: unknown };

// What it does now, when it starts; a search of the web once it is done, as
// only then Codex says what it looked for.
function tell(
  options: RunOptions,
  item: unknown,
  when: "started" | "completed",
): void {
  const { type, id } = (item ?? {}) as { type?: string; id?: string };
  const failed = when === "completed" ? failureOf(item) : null;
  if (failed) options.onActivity(failed, id);
  if ((type === "webSearch") !== (when === "completed")) return;
  for (const line of stepsOf(item, options.cwd)) options.onActivity(line, id);
}

// Told right after it wrote one of the places it is given, as Claude Code's
// hook does (write-guard.ts); a file emptied to take it out goes.
function written(
  server: CodexAppServer,
  active: ActiveCodex,
  options: RunOptions,
  item: unknown,
): void {
  const places = options.writable ?? [];
  const files = changedFiles(item).filter((file) => within(places, file));
  if (files.length === 0) return;
  writtenInPlaces(files);
  if (!options.afterWrite || !active.turnId) return;
  void server
    .request("turn/steer", {
      threadId: active.threadId,
      expectedTurnId: active.turnId,
      input: [{ type: "text", text: options.afterWrite }],
    })
    .catch(() => undefined);
}

async function beginTurn(
  server: CodexAppServer,
  threadId: string,
  limits: CodexLimits,
  options: RunOptions,
): Promise<string | null> {
  const response = await server.request("turn/start", {
    threadId,
    input: [{ type: "text", text: promptFor(options) }],
    cwd: options.cwd,
    ...(options.model ? { model: options.model } : {}),
    ...(options.effort ? { effort: options.effort } : {}),
    approvalPolicy: "never",
    ...(limits.profile
      ? { permissions: PROFILE }
      : { sandboxPolicy: { type: "dangerFullAccess" } }),
  });
  const turn = response.result?.turn as { id?: string } | undefined;
  return turn?.id ?? null;
}

function hear(
  message: Wire,
  output: Answer,
  active: ActiveCodex,
  options: RunOptions,
  finish: (result: ClaudeResult) => void,
): void {
  const params = message.params ?? {};
  if (message.method === "turn/started") {
    const turn = params.turn as { id?: string } | undefined;
    if (turn?.id) active.turnId = turn.id;
    active.confirm();
    active.interrupt();
  }
  if (fromModel(message)) {
    active.confirm();
    options.onAnswer?.();
  }
  if (message.method === "item/agentMessage/delta")
    streamText(params, output, options.onText);
  if (message.method === "item/started") tell(options, params.item, "started");
  if (message.method === "turn/completed") {
    const result = turnResult(params.turn, output.text, active.threadId);
    if (result.ok) active.confirm();
    finish(result);
  }
}

// A part of the model's reply, or something it does: not the words sent to
// it, which Codex also lists as an item.
function fromModel(message: Wire): boolean {
  if (message.method === "item/agentMessage/delta") return true;
  const item = message.params?.item as { type?: string } | undefined;
  return message.method === "item/started" && item?.type !== "userMessage";
}

// One answer can be several messages: each starts a paragraph of its own.
function streamText(
  { delta, itemId }: Record<string, unknown>,
  output: Answer,
  onText: RunOptions["onText"],
): void {
  if (typeof delta !== "string" || !delta) return;
  const another = output.text && itemId !== output.message;
  output.text += another ? `\n\n${delta}` : delta;
  output.message = itemId;
  onText?.(output.text);
}

function turnResult(
  value: unknown,
  text: string,
  session: string,
): ClaudeResult {
  const turn = value as
    { status?: string; error?: { message?: string } } | undefined;
  if (turn?.status === "completed") return { ok: true, text, session };
  return {
    ok: false,
    text,
    error: turn?.error?.message ?? `Codex turn ${turn?.status ?? "failed"}.`,
    by: "codex",
    session,
  };
}

function timeLimit(
  server: CodexAppServer,
  active: ActiveCodex,
  options: RunOptions,
  output: Answer,
  finish: (result: ClaudeResult) => void,
): NodeJS.Timeout {
  const timer = setTimeout(() => {
    if (active.turnId)
      server.notify("turn/interrupt", {
        threadId: active.threadId,
        turnId: active.turnId,
      });
    const ending = setTimeout(() => {
      finish({
        ok: false,
        text: output.text,
        error: "Codex reached the time limit.",
        by: "codex",
        session: active.threadId,
      });
    }, 3_000);
    ending.unref();
  }, options.timeLimitMs);
  timer.unref();
  return timer;
}

function promptFor(options: RunOptions): string {
  const rules = [
    options.instructions,
    options.ownFolder ? REFUSED_NOTE : undefined,
  ].filter(Boolean);
  return rules.length
    ? `${rules.join("\n\n")}\n\n${options.prompt}`
    : options.prompt;
}

function failure(error: unknown): ClaudeResult {
  const message = error instanceof Error ? error.message : String(error);
  return { ok: false, text: "", error: message, by: "codex" };
}
