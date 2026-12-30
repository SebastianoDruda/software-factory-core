// JSON-RPC connection to Codex's local app-server.

import { logEvent, whereOf } from "../log/log.ts";
import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { createInterface } from "node:readline";
import { existsSync } from "node:fs";

import { type Mcp, MCP_TOOL_TIMEOUT_MS, type RunOptions } from "./claude.ts";
import { commandThere } from "./claude-command.ts";
import { hooksOf } from "./codex-hooks.ts";
import { agentSession, type AgentSession } from "./session-mark.ts";
import { runEnv } from "./temp-env.ts";
import { runBehind } from "../run-behind.ts";
import { unstarted } from "./warm-lines.ts";

export type Wire = {
  id?: number;
  method?: string;
  params?: Record<string, unknown>;
  result?: Record<string, unknown>;
  error?: { message?: string };
};

// The program never ran, or reads nothing, without a word of its own: nothing
// about its settings or sign-in is known.
export class CodexOutOfReach extends Error {
  // Not on this computer at all; none: it is there but does not run.
  readonly missing: boolean;

  constructor(
    message: string,
    options?: ErrorOptions & { missing?: boolean },
  ) {
    super(message, options);
    this.missing = options?.missing ?? false;
  }
}

export const CODEX_DOES_NOT_RUN = "Codex is there but does not run";

// It ended while a conversation waited for it. The chat knows these words, and
// what the program printed is in the log alone.
export const CODEX_STOPPED = "Codex stopped in the middle of its answer";

// Once it ended, how long what it wrote may still come in, when something it
// started holds its output open.
const AFTER_END_MS = 1_000;

// It ended before it answered the first message: broken, or (strictly
// started) not knowing a setting, which codex-check.ts tells apart.
export class CodexDoesNotRun extends CodexOutOfReach {
  // What it printed, or how it ended.
  readonly said: string;

  constructor(printed: string, exit: number | null) {
    const how =
      exit === null
        ? "without saying anything"
        : `with exit code ${String(exit)}`;
    const said = printed || `Codex ended ${how}.`;
    const ended = printed ? `It said: ${printed}` : `It ended ${how}.`;
    super(
      `${CODEX_DOES_NOT_RUN}: it ended right after starting. Run \`codex --version\` in a terminal to see why, and install Codex again if it fails there too. ${ended}`,
    );
    this.said = said;
  }
}

type Pending = {
  resolve(value: Wire): void;
  reject(error: Error): void;
};

export class CodexAppServer {
  private readonly child: ChildProcessWithoutNullStreams;
  private readonly pending = new Map<number, Pending>();
  private readonly listeners = new Set<(message: Wire) => void>();
  private readonly ends = new Set<(error: Error) => void>();
  private requestId = 0;
  private errors = "";
  // Why nothing more can be said to it, once a write to it failed.
  private deaf: string | null = null;
  // Why nothing more comes from it, once it ended.
  private gone: Error | null = null;
  private exit: number | null = null;
  // Why Kobble closed it; none: it stopped by itself.
  why: string | null = null;
  // Kobble asked it to end, so ending is no surprise.
  private closed = false;
  // The folder a turn runs in, for the log; none for a look at the models.
  private where: ReturnType<typeof whereOf> | null = null;
  // What it started, stopped with it (session-mark.ts).
  private readonly left: ReturnType<AgentSession["follow"]>;

  // Says in the log that the turn's Codex ended, once.
  saidEnded(exit: number | null): void {
    if (!this.where) return;
    logEvent({
      what: "agent.ended",
      why: this.why ?? this.stoppedByItself(),
      ...this.where,
      exit,
    });
    this.where = null;
  }

  // With the last lines it printed, when nobody asked it to end.
  private stoppedByItself(): string {
    const printed = this.errors.trim().split("\n").slice(-3).join(" / ");
    return this.closed || !printed
      ? "Codex stopped"
      : `Codex stopped. It printed: ${printed}`;
  }

  private constructor(
    child: ChildProcessWithoutNullStreams,
    session: AgentSession,
    cwd?: string,
  ) {
    this.child = child;
    this.left = session.follow(child, cwd);
    createInterface({ input: child.stdout }).on("line", (line) => {
      this.received(line);
    });
    child.stderr.on("data", (part: Buffer) => {
      this.errors += part.toString();
    });
    // A write to a program that reads no more: unheard, it ends Kobble. It
    // is stopped, and what it asked fails once it has ended, with its own
    // words when it said any.
    child.stdin.on("error", (error: NodeJS.ErrnoException) => {
      this.deaf ??= `Codex stopped reading what Kobble sends it (${error.code ?? error.name}).`;
      this.why ??= "Codex stopped reading what Kobble sends it";
      // A conversation says so as it ends; the look before it has no line.
      if (!this.where) logEvent({ what: "agent.ended", why: this.why });
      child.kill("SIGKILL");
    });
    // A failed start never gets here (`spawned`). A later error, such as a
    // stop that fails, must not end Kobble either: it is told as the reason.
    child.on("error", (error) => {
      this.errors += error.message;
    });
    // Ended, its output may stay open: a program it started still holds it.
    child.on("exit", () => {
      setTimeout(() => {
        child.stdout.destroy();
        child.stderr.destroy();
      }, AFTER_END_MS).unref();
    });
    child.on("close", (code, signal) => {
      const error = this.endedWith(code, signal);
      this.saidEnded(code);
      this.gone = error;
      this.exit = code;
      // These hear it first: a request's failure comes a moment later.
      for (const listener of this.ends) listener(error);
      this.ends.clear();
      for (const pending of this.pending.values()) pending.reject(error);
      this.pending.clear();
    });
  }

  // What is told to whoever still waits, now that it ended.
  private endedWith(code: number | null, signal: string | null): Error {
    const said = this.errors.trim();
    if (!said && this.deaf) return new CodexOutOfReach(this.deaf);
    // No conversation (`where`): a look before one, which tells what it said.
    if (!this.where)
      return new Error(
        said || `Codex app-server exited (${code ?? "unknown"}).`,
      );
    // Kobble ended it (Stop, or closing): no failure of Codex's.
    if (this.why) return new Error("Codex turn interrupted.");
    const how =
      code === null ? `signal ${String(signal)}` : `exit code ${String(code)}`;
    return new Error(`${CODEX_STOPPED} (${how}).`);
  }

  // Told once it ended, also when it had before anybody listened.
  onEnd(listener: (error: Error) => void): () => void {
    if (this.gone) listener(this.gone);
    else this.ends.add(listener);
    return () => this.ends.delete(listener);
  }

  static async start(
    executable: string,
    options?: RunOptions,
    // A look before a conversation (codex-check.ts), so nothing in the log as
    // one; `strict`: a setting it does not know is an error.
    { strict = false, check = false } = {},
  ): Promise<CodexAppServer> {
    const args = argsFor(options);
    if (strict) args.splice(1, 0, "--strict-config");
    const session = agentSession({ ...process.env, ...runEnv(options ?? {}) });
    const child = await spawned(executable, args, session, options?.cwd);
    runBehind(child.pid);
    const server = new CodexAppServer(child, session, options?.cwd);
    if (options && !check) {
      server.where = whereOf(options.cwd);
      logEvent({
        what: "agent.begun",
        why: "A conversation with Codex starts",
        ...server.where,
      });
    }
    try {
      await server.request("initialize", {
        clientInfo: {
          name: "software_factory",
          title: "Software Factory",
          version: "0.1.0",
        },
        // Its permission profiles are not settled yet.
        ...(options ? { capabilities: { experimentalApi: true } } : {}),
      });
      server.notify("initialized", {});
      return server;
    } catch (error) {
      server.close();
      throw server.startFailure(error);
    }
  }

  // Ended without an answer, rather than answering with an error.
  private startFailure(error: unknown): unknown {
    return this.gone
      ? new CodexDoesNotRun(this.errors.trim(), this.exit)
      : error;
  }

  request(method: string, params: Record<string, unknown>): Promise<Wire> {
    return new Promise((resolve, reject) => {
      if (this.gone) {
        reject(this.gone);
        return;
      }
      const id = ++this.requestId;
      this.pending.set(id, { resolve, reject });
      this.write({ method, id, params });
    });
  }

  notify(method: string, params: Record<string, unknown>): void {
    this.write({ method, params });
  }

  onMessage(listener: (message: Wire) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  close(): void {
    this.closed = true;
    this.child.stdin.end();
    const timer = setTimeout(() => this.child.kill("SIGTERM"), 1_000);
    timer.unref();
    this.left.closing();
  }

  // Once what it started is stopped, after it was closed.
  swept(): Promise<void> {
    return this.left.swept();
  }

  private write(message: Record<string, unknown>): void {
    // Closed: what still waits for an answer fails when it ends.
    if (this.child.stdin.writableEnded) return;
    this.child.stdin.write(`${JSON.stringify(message)}\n`);
  }

  private received(line: string): void {
    let message: Wire;
    try {
      message = JSON.parse(line) as Wire;
    } catch {
      return;
    }
    this.reply(message);
    for (const listener of this.listeners) listener(message);
  }

  private reply(message: Wire): void {
    if (typeof message.id !== "number") return;
    const pending = this.pending.get(message.id);
    if (!pending) return;
    this.pending.delete(message.id);
    if (message.error)
      pending.reject(
        new Error(message.error.message ?? "Codex app-server failed."),
      );
    else pending.resolve(message);
  }
}

// The program once it runs. A start that fails is told in words of its own,
// with neither Node's (the chat reads "spawn … ENOENT" as Claude Code
// missing) nor the program's path, which can hold a person's name.
async function spawned(
  executable: string,
  args: string[],
  session: AgentSession,
  cwd?: string,
): Promise<ChildProcessWithoutNullStreams> {
  try {
    const child = spawn(executable, args, {
      ...(cwd === undefined ? {} : { cwd }),
      stdio: ["pipe", "pipe", "pipe"],
      env: session.env,
    });
    // Some failures are thrown by spawn itself, the others come after.
    if (child.pid === undefined)
      await new Promise((_resolve, reject) => child.once("error", reject));
    return child;
  } catch (error) {
    const failed = error as NodeJS.ErrnoException;
    const code = failed.code ?? failed.name;
    logEvent({
      what: "agent.ended",
      why: `Codex could not be started (${code})`,
      ...(cwd === undefined ? {} : whereOf(cwd)),
    });
    const missing = code === "ENOENT" && !commandThere(executable);
    throw new CodexOutOfReach(
      whyUnstarted(executable, code, missing, failed, cwd),
      { cause: error, missing },
    );
  }
}

function whyUnstarted(
  executable: string,
  code: string,
  missing: boolean,
  error: Error,
  cwd?: string,
): string {
  // A missing folder is blamed on the program.
  if (cwd !== undefined && !existsSync(cwd)) return unstarted(cwd, error);
  if (missing)
    return "Codex is not on this computer. Install it, or set CODEX_PATH to where it is and restart Kobble.";
  return `Codex is there but could not be started (${code}). Run \`codex --version\` in a terminal to see why.`;
}

function argsFor(options?: RunOptions): string[] {
  const args = [
    "app-server",
    "--listen",
    "stdio://",
    "--config",
    "mcp_servers={}",
  ];
  const servers = options
    ? [options.mcp, ...(options.alsoMcp ?? [])].filter(
        (one): one is Mcp => one !== undefined,
      )
    : [];
  for (const server of servers) args.push("--config", mcpConfig(server));
  const hooks = options ? hooksOf(options) : [];
  if (hooks.length > 0) {
    const entries = hooks.map(
      ({ matcher, command, timeout }) =>
        `{ matcher = ${toml(matcher)}, hooks = [{ type = "command", command = ${toml(command)}, timeout = ${String(timeout)} }] }`,
    );
    args.push("--config", `hooks.PreToolUse=[${entries.join(", ")}]`);
  }
  return args;
}

function mcpConfig(server: Mcp): string {
  const headers = Object.entries(server.headers)
    .map(([name, value]) => `${toml(name)} = ${toml(value)}`)
    .join(", ");
  const fields = [
    `url = ${toml(server.url)}`,
    `http_headers = { ${headers} }`,
    "enabled = true",
    `tool_timeout_sec = ${String(MCP_TOOL_TIMEOUT_MS / 1000)}`,
    'default_tools_approval_mode = "approve"',
  ];
  // The name stays bare: Codex splits the key at dots and keeps any quotes.
  return `mcp_servers.${server.name} = { ${fields.join(", ")} }`;
}

function toml(value: string): string {
  return JSON.stringify(value);
}
