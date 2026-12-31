// How long a run's steps took, what they were at, and the time nothing
// recorded explains. The counting is the server's (run-times.ts), which the
// digest for Sieve shares.

import type { HistoryRun } from "./run-history-schema";

export {
  afterMs,
  beforeMs,
  GAP_WORTH_SAYING_MS,
  partMs,
  tookMs,
  unexplainedMs,
} from "../../../../server/src/run-times.ts";

export type HistoryStep = HistoryRun["steps"][number];

// Still going: the step that is on in a run that has not ended and was not
// cut off.
export function goingOn(run: HistoryRun, step: HistoryStep): boolean {
  return (
    run.ended === null &&
    step.outcome === "now" &&
    step.reason !== "interrupted"
  );
}
