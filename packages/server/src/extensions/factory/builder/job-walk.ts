// A job's walk over its card's line (jobs.ts), each step kept in the card's
// run and ended with nothing left running (step-closing.ts).

import type { FlowLine } from "@software-factory/core";

import { BuildRun } from "./build-runs.ts";
import type { BuildLine } from "./build-line.ts";
import { cardLog } from "./card-log.ts";
import type { BoardCard } from "./decide.ts";
import { Held, type Holds } from "./holds.ts";
import type { JobsOptions } from "./jobs-options.ts";
import { TakenOver } from "./owned.ts";
import { recordedOf } from "./run-outcome.ts";
import type { StatusKeeper } from "./status-keeper.ts";
import type { Closing } from "./step-closing.ts";
import { endStoppedStep } from "./stopped-step.ts";
import type { Stopping } from "./stopping.ts";
import { lookingAt, withTools } from "./tools-pause.ts";
import { Paused, pauseOf } from "./usage-limit.ts";
import { type Walked, walkLine } from "./walk.ts";

export type WalkParts = {
  options: JobsOptions;
  holds: Holds;
  status: StatusKeeper;
  stopping: Stopping;
  now: () => Date;
};

// The card's line, each step kept in its run. A step that throws ends the
// run too, so its record never stays "now": Claude's usage limit pauses
// the card (run()), and so does GitHub not answering in time (it carries
// on by itself a little later); any other error stops it in Backlog,
// stuck, so it is not taken again at once (null).
export async function walkCard(
  { options, holds, status, stopping, now }: WalkParts,
  card: BoardCard,
  line: BuildLine,
  record: BuildRun | null,
  {
    flow,
    resumeAt,
    onStep,
    close,
  }: {
    flow: FlowLine;
    resumeAt: string | null;
    onStep: (step: string) => void;
    close: Closing["close"];
  },
): Promise<Walked | null> {
  const log = cardLog(options.project, card.number);
  let at: string | undefined;
  try {
    return await walkLine(
      flow,
      async (step, input) => {
        // Paused: before the next step, so no step is cut short.
        holds.step(card.number, step.name);
        status.step(card.number, step.name);
        at = step.id;
        onStep(step.id);
        record?.begin(step.id);
        log.begun(step.id);
        const run = withTools(
          lookingAt(options, card, () => now()),
          (s, i) => line.run(s, i),
        );
        const outcome = await run(step, input).finally(close);
        record?.end(...recordedOf(outcome));
        log.ended(step.id, recordedOf(outcome));
        return outcome;
      },
      resumeAt,
    );
  } catch (caught) {
    const error = pauseOf(caught, now());
    const paused =
      error instanceof Paused ||
      error instanceof Held ||
      error instanceof TakenOver;
    endStoppedStep(record, error, caught);
    log.stopped(error, caught, at);
    // Paused by the owner, its run stays open: Resume goes on from it
    // like after a restart.
    if (!(error instanceof Held)) record?.finish();
    if (paused) throw error;
    await stopping.onError(card, error);
    return null;
  }
}
