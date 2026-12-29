// What the warm Claude Code is told and tells, line by line, and its end in
// the log.

import { existsSync } from "node:fs";

import { errorSaid } from "../log/blank.ts";
import { logEvent } from "../log/log.ts";
import type { Child } from "./claude-process.ts";
import type { ClaudeResult } from "./events.ts";

export function begun(where: Ending["where"], resumed: boolean): void {
  logEvent({
    what: "agent.begun",
    why: resumed
      ? "A conversation with Claude goes on"
      : "A conversation with Claude starts",
    ...where,
  });
}

// What of an open conversation its end is said from.
type Ending = {
  why: string | null;
  said: boolean;
  where: { project: string; card?: number };
};

// The end of a conversation's Claude Code in the log, once.
export function ended(open: Ending, exit: number | null): void {
  if (open.said) return;
  open.said = true;
  logEvent({
    what: "agent.ended",
    why: open.why ?? "Claude Code stopped by itself",
    ...open.where,
    exit,
  });
}

// Why a turn failed, as the log says it: the first line of what Claude Code
// called the error, short and blanked.
export function failedWhy(error: string | undefined): string {
  const first = errorSaid(error ?? "").split("\n")[0] ?? "";
  return first ? `Its turn failed: ${first.slice(0, 160)}` : "Its turn failed";
}

// One message from the user, as Claude Code reads it over standard input.
export function userLine(content: string): string {
  return `${JSON.stringify({ type: "user", message: { role: "user", content } })}\n`;
}

// A turn's result once nothing its Claude Code started runs any more: a
// one-off run is followed by the next step at once.
export async function whenSwept<Result>(
  child: Pick<Child, "swept"> | null,
  result: Result,
): Promise<Result> {
  await child?.swept?.();
  return result;
}

// Why Claude Code could not be started. Node blames the program for a missing
// folder too ("spawn claude ENOENT"), so the folder is named when it is gone.
export function unstarted(cwd: string, error: Error): string {
  return existsSync(cwd) ? error.message : `The folder ${cwd} is not there.`;
}

// A turn's answer with the ones before it, when something told in its middle
// was answered next; `latest`: those written since that was taken in.
export function together(
  turn: { answered: string[]; shown: number; tookIn: boolean },
  result: ClaudeResult,
): ClaudeResult {
  const since = [...turn.answered.slice(turn.shown), result.text];
  return {
    ...result,
    text: [...turn.answered, result.text].join("\n\n"),
    ...(turn.tookIn ? { latest: since.join("\n\n") } : {}),
  };
}
