// What happens to a card, in Kobble's log: its steps as they begin and end,
// and why it waits, is paused, goes on, is tried again or given up. Only the
// reason's kind and fixed words: never what a person or an agent wrote.

import { basename } from "node:path";

import { errorSaid, logEvent, type LogEvent } from "@software-factory/core";

import type { RunReason, StepOutcome } from "./build-runs.ts";
import { Held } from "./holds.ts";
import { TakenOver } from "./owned.ts";
import { Paused } from "./usage-limit.ts";

const WHY: Record<RunReason, string> = {
  "owner-decision": "It asks a person",
  environment: "Its environment could not be set up",
  proof: "The proof was not good enough",
  "proof-tooling": "What takes the proof did not work",
  "check-failed": "A check failed",
  transient: "A limit or a service that does not answer",
  exhausted: "It used up its sessions",
  interrupted: "It was interrupted",
  "owner-paused": "The owner paused it",
  failed: "An error",
  unknown: "For no named reason",
};

export function cardLog(project: string | undefined, card: number) {
  const about = {
    ...(project ? { project: basename(project) } : {}),
    card,
  };
  const say = (
    what: LogEvent,
    why: string,
    step?: string,
    outcome?: string,
  ) => {
    logEvent({ what, why, ...about, step, outcome });
  };
  const log = {
    begun: (step: string) => {
      say("card.step-begun", "The card's line reached it", step);
    },
    ended: (
      step: string,
      [outcome, , reason]: [
        Exclude<StepOutcome, "now">,
        string | null,
        RunReason?,
      ],
    ) => {
      const why = reason ? WHY[reason] : "It went through";
      say("card.step-ended", why, step, outcome);
    },
    waiting: (why: string, step?: string) => {
      say("card.waiting", why, step);
    },
    paused: (why: string, step?: string) => {
      say("card.paused", why, step);
    },
    // It waits until Kobble is updated (older-kobble.ts).
    behind: (why: string) => {
      say("card.kobble-older", why);
    },
    // Picked up again, when a run before left something to go on from.
    resumedAt: (step: string | null, passed: readonly string[]) => {
      if (!step && passed.length === 0) return;
      const why = step
        ? `It goes on at the step ${step}`
        : "It goes on where the last run ended";
      say("card.resumed", why);
    },
    retried: (why: string, step?: string) => {
      say("card.retried", why, step);
    },
    gaveUp: (why: string) => {
      say("card.gave-up", why);
    },
    failed: (error: unknown, step?: string) => {
      say("card.step-ended", errorSaid(error), step, "failed");
    },
  };
  return {
    ...log,
    // How a step that threw leaves the card.
    stopped: stopped(log),
  };
}

type Said = {
  paused: (why: string, step?: string) => void;
  waiting: (why: string, step?: string) => void;
  failed: (error: unknown, step?: string) => void;
};

const stopped =
  (log: Said) =>
  (error: unknown, caught: unknown, step: string | undefined): void => {
    if (error instanceof Held) log.paused("The owner pressed Pause", step);
    else if (error instanceof Paused) log.waiting(error.why, step);
    else if (error instanceof TakenOver)
      log.waiting("Another computer has the card", step);
    else log.failed(caught, step);
  };
