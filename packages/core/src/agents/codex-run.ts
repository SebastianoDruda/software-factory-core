// One app-server thread and turn, with the same session key Kobble uses for
// the corresponding conversation.

import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";

import { generalRoot, kobbleHome } from "../projects/home.ts";

import type { ClaudeResult, Refusal } from "./events.ts";
import { CodexAppServer, type Wire } from "./codex-app-server.ts";
import { checkSettings } from "./codex-check.ts";
import { changedFiles, refusalOf, stepsOf } from "./codex-events.ts";
import { type CodexLimits, codexLimits, PROFILE } from "./codex-limits.ts";
import type { RunOptions } from "./claude.ts";
import { hookTrust } from "./codex-hooks.ts";
import { REFUSED_NOTE } from "./own-folder.ts";
import { within, writtenInPlaces } from "./written-places.ts";

export type ActiveCodex = {
  server: CodexAppServer;
  threadId: string;
  turnId: string | null;
};

export async function runCodex(
  executable: string,
  options: RunOptions,
  threads: Map<string, string>,
  activeTurns: Map<string, ActiveCodex>,
): Promise<ClaudeResult> {
  let server: CodexAppServer | undefined;
  const sessionKey = options.session?.id;
  try {
    const limits = codexLimits(executable, options);
    await checkSettings(executable, options, limits);
    server = await CodexAppServer.start(executable, options);
    const threadId = await threadFor(server, limits, options, threads);
    if (sessionKey) {
      threads.set(sessionKey, threadId);
      storeThread(sessionKey, threadId, options.env);
    }
    const active: ActiveCodex = { server, threadId, turnId: null };
    if (sessionKey) activeTurns.set(sessionKey, active);
    return await turnWith(server, active, limits, options);
  } catch (error) {
    return failure(error);
  } finally {
    if (sessionKey) activeTurns.delete(sessionKey);
    server?.close();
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
  const output = { text: "" };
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
    if (message.method === "item/completed")
      written(server, active, options, message.params?.item);
    output.text = hear(message, output.text, active, options, finish);
  });
  const started = beginTurn(server, threadId, limits, options).then(
    (turnId) => {
      active.turnId = turnId;
      if (!completed && options.timeLimitMs && options.timeLimitMs > 0)
        timer = timeLimit(server, active, options, output, finish);
    },
  );
  void started.catch((error: unknown) => {
    finish(failure(error));
  });
  return result
    .then((answer) =>
      refused.length > 0 ? { ...answer, refused: [...refused] } : answer,
    )
    .finally(() => {
      unlisten();
      if (timer) clearTimeout(timer);
    });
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
  writing: string,
  active: ActiveCodex,
  options: RunOptions,
  finish: (result: ClaudeResult) => void,
): string {
  const params = message.params ?? {};
  if (message.method === "turn/started") {
    const turn = params.turn as { id?: string } | undefined;
    if (turn?.id) active.turnId = turn.id;
  }
  if (message.method === "item/agentMessage/delta")
    writing = streamText(params.delta, writing, options.onText);
  if (message.method === "item/started")
    for (const line of stepsOf(params.item, options.cwd))
      options.onActivity(line);
  if (message.method === "turn/completed")
    finish(turnResult(params.turn, writing, active.threadId));
  return writing;
}

function streamText(
  delta: unknown,
  writing: string,
  onText: RunOptions["onText"],
): string {
  if (typeof delta !== "string") return writing;
  const next = writing + delta;
  onText?.(next);
  return next;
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
    session,
  };
}

function timeLimit(
  server: CodexAppServer,
  active: ActiveCodex,
  options: RunOptions,
  output: { text: string },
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

function storedThread(
  session: string,
  env: RunOptions["env"],
): string | undefined {
  const path = threadFile(session, env);
  if (!existsSync(path)) return undefined;
  try {
    const saved = JSON.parse(readFileSync(path, "utf8")) as {
      threadId?: unknown;
    };
    return typeof saved.threadId === "string" ? saved.threadId : undefined;
  } catch {
    return undefined;
  }
}

function storeThread(
  session: string,
  threadId: string,
  env: RunOptions["env"],
): void {
  const path = threadFile(session, env);
  mkdirSync(dirname(path), { recursive: true });
  const temp = `${path}.${process.pid}.tmp`;
  writeFileSync(temp, JSON.stringify({ threadId }), { mode: 0o600 });
  renameSync(temp, path);
}

function threadFile(session: string, env: RunOptions["env"]): string {
  const key = createHash("sha256").update(session).digest("hex");
  const root = generalRoot(kobbleHome({ ...process.env, ...env }));
  return join(root, "settings", "codex-sessions", `${key}.json`);
}

function failure(error: unknown): ClaudeResult {
  const message = error instanceof Error ? error.message : String(error);
  return { ok: false, text: "", error: message };
}
