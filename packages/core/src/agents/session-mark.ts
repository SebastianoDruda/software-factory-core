// What an agent started is stopped with its session. Closing the agent's
// process group is not enough: Claude Code gives each command it runs a
// group of its own, so a server started with `&` stays (issue #1232). So
// each session gets a mark in its settings, which everything it starts
// inherits, also once its parent has ended, and what carries the mark is
// stopped when the session ends, and, at the next start, when its Kobble
// ended without doing so. Never this process or what is above it. Nothing
// is marked or listed on Windows, so nothing is stopped there. macOS shows
// no settings of its own programs (zsh, sh, sleep …), so their mark cannot
// be read there: what they run in a card's copy is found by its folder.

import type { ChildProcess } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readlinkSync } from "node:fs";

import { errorSaid } from "../log/blank.ts";
import { logEvent, whereOf } from "../log/log.ts";
import {
  marked,
  type Marked,
  SESSION_FOLDER,
  SESSION_MARK,
  statOf,
} from "./session-programs.ts";

export { SESSION_MARK };

// How long a program asked to stop gets before it is killed outright.
const GRACE_MS = 3_000;
// How long an agent asked to end is waited for before looking.
const AGENT_MS = GRACE_MS + 1_000;

// This process and every program above it.
function above(programs: Marked[]): Set<number> {
  const parents = new Map(programs.map((one) => [one.pid, one.parent]));
  const own = new Set([process.pid, process.ppid]);
  let up = process.ppid;
  while (up > 1) {
    up =
      (process.platform === "linux" ? statOf(up)?.parent : parents.get(up)) ??
      0;
    if (own.has(up)) break;
    own.add(up);
  }
  return own;
}

const send = (pid: number, name: NodeJS.Signals) => {
  try {
    process.kill(pid, name);
  } catch {
    // Already stopped.
  }
};

// Asks the programs whose marks match to stop, and kills those still there
// after a moment. Gives back every program it asked.
async function stopMarked(
  matches: (mark: string) => boolean,
): Promise<Marked[]> {
  const asked = new Map<number, Marked>();
  const until = Date.now() + GRACE_MS;
  for (;;) {
    const programs = await marked();
    const own = above(programs);
    const left = programs.filter(
      (one) => !own.has(one.pid) && one.marks.some(matches),
    );
    if (left.length === 0) break;
    const late = Date.now() >= until;
    for (const one of left) {
      if (late) send(one.pid, "SIGKILL");
      else if (!asked.has(one.pid)) send(one.pid, "SIGTERM");
      asked.set(one.pid, one);
    }
    if (late) break;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return [...asked.values()];
}

// The names of what was stopped in a folder, until whoever keeps the card's
// history takes them.
const stoppedIn = new Map<string, string[]>();

function keep(folder: string, stopped: Marked[]): void {
  if (stopped.length === 0) return;
  stoppedIn.set(folder, [
    ...(stoppedIn.get(folder) ?? []),
    ...stopped.map((one) => one.name),
  ]);
}

// What was stopped of the sessions of this folder since last asked.
export function takeSessionLeftovers(folder: string): string[] {
  const names = stoppedIn.get(folder) ?? [];
  stoppedIn.delete(folder);
  return names;
}

function said(stopped: Marked[], why: string, cwd?: string): void {
  if (stopped.length === 0) return;
  const names = [...new Set(stopped.map((one) => one.name))].join(", ");
  logEvent({
    what: "agent.leftovers",
    why,
    ...(cwd ? whereOf(cwd) : {}),
    outcome: `${String(stopped.length)} stopped: ${names}`,
  });
}

const pending = new Set<Promise<void>>();

// Waits until every session that is ending has had its programs stopped:
// what Kobble does before it ends.
export async function sessionsSwept(): Promise<void> {
  while (pending.size > 0) await Promise.all(pending);
}

function tracked(work: Promise<void>): Promise<void> {
  const one: Promise<void> = work
    .catch((error: unknown) => {
      logEvent({
        what: "passed-over",
        why: `Programs an agent left running could not be stopped: ${errorSaid(error)}`,
      });
    })
    .finally(() => pending.delete(one));
  pending.add(one);
  return one;
}

// Which Kobble a mark is of: its process, when that started (a process id
// is used again), and the space its id counts in (a shell of its own has
// its own ids, so a Kobble in one cannot say who outside it still runs).
function space(): string {
  if (process.platform !== "linux") return "0";
  return /\d+/.exec(readlinkSync("/proc/self/ns/pid"))?.[0] ?? "0";
}
const startedAt = (pid: number) =>
  process.platform === "linux" ? (statOf(pid)?.started ?? null) : "0";

function thisKobble(): string {
  if (process.platform === "win32") return "0.0.0";
  return [space(), process.pid, startedAt(process.pid)].join(".");
}

// Whether the Kobble a mark names is gone, as far as this one can tell.
function gone(mark: string): boolean {
  const [ns, pid, started] = mark.split(".");
  if (ns !== space()) return false;
  try {
    process.kill(Number(pid), 0);
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "ESRCH";
  }
  return String(startedAt(Number(pid))) !== started;
}

// What was stopped at start, left by an earlier Kobble: kept apart, as no
// step of this one ran it.
const stoppedAtStart = new Map<string, string[]>();

export function takeDeadLeftovers(folder: string): string[] {
  const names = stoppedAtStart.get(folder) ?? [];
  stoppedAtStart.delete(folder);
  return names;
}

// Stops what sessions of a Kobble that no longer runs left behind, for
// example after a crash.
export function clearDeadSessions(): Promise<void> {
  const why = "The Kobble that started them no longer runs";
  return tracked(
    stopMarked(gone).then((stopped) => {
      const folders = new Set(stopped.map((one) => one.folder));
      for (const folder of folders) {
        const own = stopped.filter((one) => one.folder === folder);
        said(own, why, folder);
        if (folder)
          stoppedAtStart.set(
            folder,
            own.map((one) => one.name),
          );
      }
    }),
  );
}

// The sessions whose programs are not yet all stopped.
const open = new Map<string, string>();

// Ends every session that still works in the folder, the agent with what it
// started. The names of what had to be stopped.
export async function stopSessionsIn(folder: string): Promise<string[]> {
  const marks = new Set(
    [...open].flatMap(([mark, at]) => (at === folder ? [mark] : [])),
  );
  if (marks.size === 0) return [];
  const stopped = await stopMarked((one) => marks.has(one));
  said(stopped, "The step they ran in ended", folder);
  return stopped.map((one) => one.name);
}

export type AgentSession = {
  // The settings to start the agent with.
  env: NodeJS.ProcessEnv;
  // Follows the agent once started: what it left is stopped when it ends.
  follow(
    agent: ChildProcess,
    cwd?: string,
  ): {
    // Kobble is ending it; `group`: its process group, ended with it.
    closing(group?: number): void;
    // Once everything it started is stopped.
    swept(): Promise<void>;
  };
};

// The settings of a new session: its mark beside those of the sessions it
// was started inside, and its folder, never an outer one's.
function markedEnv(
  env: NodeJS.ProcessEnv,
  mark: string,
  folder: string | undefined,
): NodeJS.ProcessEnv {
  return {
    ...env,
    [SESSION_MARK]: [env[SESSION_MARK], mark].filter(Boolean).join(","),
    // Left out by the spawn when undefined.
    [SESSION_FOLDER]: folder && Buffer.from(folder).toString("base64url"),
  };
}

// A new session of an agent, started with these settings.
export function agentSession(
  env: NodeJS.ProcessEnv,
  folder?: string,
): AgentSession {
  const mark = `${thisKobble()}.${randomUUID()}`;
  return {
    env: markedEnv(env, mark, folder),
    follow(agent, cwd) {
      // Set here, not with the mark: only now is the folder known.
      if (cwd) open.set(mark, cwd);
      let asked = false;
      // The agent's own group is ended with it: not said as left running.
      let own: number | undefined;
      let swept: Promise<void> | null = null;
      const exited = new Promise<void>((resolve) => {
        agent.once("exit", () => {
          resolve();
        });
        agent.once("error", () => {
          resolve();
        });
      });
      const sweep = () => {
        swept ??= tracked(
          (async () => {
            let timer: NodeJS.Timeout | undefined;
            await Promise.race([
              exited,
              new Promise((resolve) => {
                timer = setTimeout(resolve, AGENT_MS);
              }),
            ]);
            clearTimeout(timer);
            const stopped = await stopMarked((one) => one === mark);
            open.delete(mark);
            const left = stopped.filter(
              (one) => one.pid !== agent.pid && one.group !== own,
            );
            if (cwd) keep(cwd, left);
            said(
              left,
              asked
                ? "The agent's session was closed"
                : "The agent stopped by itself",
              cwd,
            );
          })(),
        );
        return swept;
      };
      void exited.then(sweep);
      return {
        closing(group) {
          asked = true;
          own = group;
          void sweep();
        },
        swept: sweep,
      };
    },
  };
}
