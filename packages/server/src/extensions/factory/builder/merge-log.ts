// A merge or Resolve in Kobble's log: asked, each step it reaches, and how
// it ended.

import { logEvent, type LogEvent } from "@software-factory/core";

import { passedOver } from "../../../log/passed-over.ts";
import type { GroupRan, Ran } from "./merge-queue.ts";

export function mergeLog(
  project: string | undefined,
  what: LogEvent,
  card: number,
  why: string,
  outcome?: string,
): void {
  logEvent({ what, why, card, project, outcome });
}

export function logGroup(
  project: string | undefined,
  jobs: { number: number }[],
  done: number[],
  alone: number[],
): void {
  for (const { number } of jobs) {
    if (done.includes(number))
      mergeLog(
        project,
        "merge.ended",
        number,
        "Its group went through",
        "done",
      );
    else if (alone.includes(number))
      mergeLog(project, "merge.step", number, "It goes on alone");
  }
}

export const logMended = (project: string | undefined, card: number): void => {
  mergeLog(project, "merge.step", card, "Mended: it joins the line again");
};

// The job's turn is over: for good, or until a pause ends.
export function logTurn(
  project: string | undefined,
  card: number,
  retryAt: Date | undefined,
): void {
  if (retryAt)
    mergeLog(
      project,
      "merge.step",
      card,
      "It waits and tries again",
      "waiting",
    );
  else mergeLog(project, "merge.ended", card, "The job is over", "ended");
}

export function logPhase(
  project: string | undefined,
  jobs: { number: number }[],
  only: number | undefined,
  phase: string,
): void {
  const why =
    phase === "host"
      ? "It waits: the code host is not ready to merge the pushed commit"
      : `It reached ${phase}`;
  for (const { number } of jobs)
    if (only === undefined || number === only)
      mergeLog(project, "merge.step", number, why);
}

// A group that threw goes on card by card; a job that threw is over.
export const groupFailed =
  (alone: number[]) =>
  (error: unknown): GroupRan => {
    passedOver("A group could not be merged together")(error);
    return { done: [], alone };
  };

export const jobFailed =
  (card: number) =>
  (error: unknown): Ran => {
    passedOver("A merge did not finish", { card })(error);
    return {};
  };
