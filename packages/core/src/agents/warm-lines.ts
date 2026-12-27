// What the warm Claude Code is told and tells, line by line, and its end in
// the log.

import { errorSaid } from "../log/blank.ts";
import { logEvent } from "../log/log.ts";
import type { ClaudeEvent } from "./events.ts";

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

// Claude Code starting to answer a message (its "init", before each turn).
// The events of Claude Code at work: its words, its tool calls and their
// results.
export const WORK = new Set(["assistant", "user", "stream_event"]);

export function isStart(event: ClaudeEvent): boolean {
  return event.type === "system" && event.subtype === "init";
}
