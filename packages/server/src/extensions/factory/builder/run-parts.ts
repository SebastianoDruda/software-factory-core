// The parts of a step: what it was at, one thing after the other or side by
// side, kept with the step in the card's run (build-runs.ts).

import { runDiagnostic } from "./run-diagnostic.ts";

export const PART_KINDS = [
  "agent",
  "command",
  "push",
  "github",
  "merge-turn",
  "products",
  "claude",
] as const;
export type PartKind = (typeof PART_KINDS)[number];

// One thing a step was at, from when to when (none while it goes on).
export type StepPart = {
  what: PartKind;
  // Which agent ("build" or "try"), or the command.
  name?: string;
  at: string;
  ended?: string;
};

// A part shorter than this explains nothing: it is not kept.
export const WORTH_KEEPING_MS = 10_000;

// The step that is on, how to save it, and the clock.
export type PartsOf = {
  step: { parts?: StepPart[] };
  save: () => void;
  now: () => Date;
};

// Runs `work`, kept as a part of the step. A push is all one part: what it
// asks of GitHub is inside it.
export async function keptPart<T>(
  { step, save, now }: PartsOf,
  what: PartKind,
  name: string | undefined,
  work: () => Promise<T>,
): Promise<T> {
  const inPush =
    what === "github" &&
    step.parts?.some((one) => one.what === "push" && !one.ended);
  if (inPush) return await work();
  const said = runDiagnostic(name ?? null);
  const part: StepPart = {
    what,
    ...(said ? { name: said } : {}),
    at: now().toISOString(),
  };
  step.parts = [...(step.parts ?? []), part];
  save();
  try {
    return await work();
  } finally {
    part.ended = now().toISOString();
    if (Date.parse(part.ended) - Date.parse(part.at) < WORTH_KEEPING_MS)
      step.parts = step.parts.filter((one) => one !== part);
    save();
  }
}
