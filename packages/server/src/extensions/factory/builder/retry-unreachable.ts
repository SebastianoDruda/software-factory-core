// Claude out of reach (an address lookup that failed, a connection that
// dropped, as after the computer slept) is no reason to end a build: the run
// is tried again a little later, in the same conversation once it has begun.
// The owner's Stop or Pause ends that wait at once.

import { setTimeout as sleep } from "node:timers/promises";

import {
  CLAUDE_UNREACHABLE,
  type ClaudeResult,
  logEvent,
} from "@software-factory/core";

import { unreachable } from "./usage-limit.ts";

// How long to wait before each new try.
export const UNREACHABLE_WAITS_MS = [30_000, 2 * 60_000, 5 * 60_000];

// A wait cut short by Stop or Pause: stopped, not Claude out of reach, so the
// turn leaves no pause and saves its work as for a stopped session.
const STOPPED: ClaudeResult = {
  ok: false,
  text: "",
  error: "Stopped while waiting for Claude.",
};

// Told to a conversation that goes on after Claude was out of reach.
const BACK_ONLINE = `The connection to Claude was lost for a moment and is back. If you were already working on what follows, carry on where you stopped.`;

// One run of Claude: its words, whether they go on in the conversation, and
// what to call once Claude answers (the conversation exists from then on).
export type RunOnce = (
  text: string,
  again: boolean,
  answering: () => void,
) => Promise<ClaudeResult>;

// Waits before the next try; false when Stop or Pause ended it, or had been
// pressed already.
async function waited(ms: number, stop?: AbortSignal): Promise<boolean> {
  try {
    await sleep(ms, undefined, stop ? { signal: stop } : {});
    return true;
  } catch (error) {
    if (!stop?.aborted) throw error;
    return false;
  }
}

// What the last try gave: stopped, one that found Claude out of reach is not
// put down to try later either.
function ending(result: ClaudeResult, stop?: AbortSignal): ClaudeResult {
  const lost = !result.ok && unreachable(result.error);
  return lost && stop?.aborted ? STOPPED : result;
}

// A run that tries again while Claude cannot be reached: the same words, with
// a line first when the conversation has them already. What is still out of
// reach after the last try, or any other error, comes back as it is; once
// `stop` is set, nothing is waited for or tried again.
export function retryingUnreachable(
  once: RunOnce,
  begun: boolean,
  onActivity: (line: string) => void,
  waitsMs: number[] = UNREACHABLE_WAITS_MS,
  {
    stop,
    ...where
  }: { project?: string; card?: number; stop?: AbortSignal } = {},
): (text: string, again: boolean) => Promise<ClaudeResult> {
  let exists = begun;
  const answering = () => {
    exists = true;
  };
  return async (text, again) => {
    let result = await once(text, again, answering);
    for (const wait of waitsMs) {
      if (result.ok || !unreachable(result.error) || stop?.aborted) break;
      onActivity(CLAUDE_UNREACHABLE);
      logEvent({
        what: "card.retried",
        why: "Claude could not be reached",
        ...where,
      });
      if (!(await waited(wait, stop))) break;
      result = await once(
        exists ? `${BACK_ONLINE}\n\n${text}` : text,
        exists || again,
        answering,
      );
    }
    return ending(result, stop);
  };
}
