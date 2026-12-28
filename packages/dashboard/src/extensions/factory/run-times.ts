// How long a run's steps took, what they were at, and the time nothing
// recorded explains.

import type { HistoryRun } from "./run-history-schema";

export type HistoryStep = HistoryRun["steps"][number];

// Less than this unexplained is not worth a line.
export const GAP_WORTH_SAYING_MS = 60_000;

type Span = Pick<HistoryStep, "at" | "ended">;

// Still going: the step that is on in a run that has not ended and was not
// cut off.
export function goingOn(run: HistoryRun, step: HistoryStep): boolean {
  return (
    run.ended === null &&
    step.outcome === "now" &&
    step.reason !== "interrupted"
  );
}

// How long it took, or takes so far; null when its end was never written.
export function tookMs(span: Span, going: boolean, now: number): number | null {
  if (span.ended) return between(span.at, Date.parse(span.ended));
  return going ? between(span.at, now) : null;
}

const between = (from: string, to: number) =>
  Math.max(0, to - Date.parse(from));

// The step's time that none of its parts covers (they may overlap).
export function unexplainedMs(
  step: HistoryStep,
  going: boolean,
  now: number,
): number {
  const all = tookMs(step, going, now);
  if (all === null) return 0;
  let covered = 0;
  let until = Date.parse(step.at);
  // Parts are kept in the order they began.
  for (const part of step.parts ?? []) {
    const took = tookMs(part, going, now);
    if (took === null) continue;
    const to = Date.parse(part.at) + took;
    covered += Math.max(0, to - Math.max(until, Date.parse(part.at)));
    until = Math.max(until, to);
  }
  return Math.max(0, all - covered);
}

// The time between the end of the step before and the start of this one.
export function beforeMs(
  before: HistoryStep | undefined,
  step: HistoryStep,
): number {
  return before?.ended ? Date.parse(step.at) - Date.parse(before.ended) : 0;
}

// The time the run stayed open after its last step.
export function afterMs(run: HistoryRun): number {
  const last = run.steps.at(-1)?.ended;
  return run.ended && last ? Date.parse(run.ended) - Date.parse(last) : 0;
}
