// One merge job (merge-queue.ts): the card's merge line, walked with the
// steps of a build (build-line.ts), so there is no second way to settle, test
// or merge. The card stays where it is and says on it how it ended: merged,
// brought up to date (Resolve), stopped by the owner, or one question. Red
// tests are not fixed here: the card leaves the line to be mended
// (merge-mend.ts).

import { type FlowLine, sessionsSwept } from "@software-factory/core";

import type { BoardCard } from "./decide.ts";
import { FACTORY_LINE } from "./factory-line.ts";
import type { Red } from "./failed-only.ts";
import { halt } from "./halt-note.ts";
import { Held, type Holds } from "./holds.ts";
import { claimAll, cardClaim } from "./job-claims.ts";
import type { JobsOptions } from "./jobs-options.ts";
import type { LineTools } from "./line-tools.ts";
import { mergeLine } from "./merge-line.ts";
import { jobOf } from "./merge-stop.ts";
import { settling } from "./merge-settle.ts";
import type { MergeJob, MergeRun, Ran } from "./merge-queue.ts";
import { type Owned, TakenOver } from "./owned.ts";
import type { StatusKeeper } from "./status-keeper.ts";
import { waitedOn } from "./stopped-step.ts";
import { type Pause, Paused, pauseOf } from "./usage-limit.ts";
import {
  ended,
  say,
  sayHalt,
  stepRunner,
  type Walk,
  walking,
  walkTools,
} from "./merge-walk.ts";
import { type RunStep, walkLine } from "./walk.ts";

// What the jobs give a merge job (jobs.ts).
export type MergeParts = {
  options: JobsOptions;
  holds: Holds;
  status: StatusKeeper;
  owned: Owned;
  now: () => Date;
  agent: (
    card: BoardCard,
    at: LineTools["at"],
    onActivity: (line: string) => void,
  ) => LineTools["agent"];
  inMergeTurn: LineTools["inMergeTurn"];
};

export type MergeWatch = MergeRun & {
  // In a group, `only` names the card the line is about.
  onActivity: (line: string, only?: number) => void;
  onPause: (pause: Pause) => void;
};

// The claim on the card where the code lives is told anew, so another
// computer never takes it for one left behind while the job runs.
const CLAIM_EVERY_MS = 5 * 60_000;

// What a job does with the card once it is this computer's.
type Walking = (
  parts: MergeParts,
  job: MergeJob,
  card: BoardCard,
  on: MergeWatch,
) => Promise<Ran>;

export async function runMerge(
  parts: MergeParts,
  job: MergeJob,
  card: BoardCard,
  on: MergeWatch,
  how: Walking = walk,
): Promise<Ran> {
  const { options, owned, holds, status } = parts;
  const { number } = card;
  const claim = options.claims
    ? await claimAll(
        options.claims,
        [cardClaim(number)],
        () => {
          on.onActivity(`Waiting for another job on #${String(number)}`);
        },
        options.claimPollMs,
      )
    : null;
  let renew: NodeJS.Timeout | undefined;
  try {
    // What a Kobble that ended badly left running is gone first.
    await sessionsSwept();
    // A job stopped before it began has nothing to do for a card in Review.
    if (on.stopped() && card.stage !== "doing") {
      await leftRed(parts, job);
      return {};
    }
    await owned.take(number, false);
    renew = setInterval(() => {
      void owned.take(number, false).catch(() => undefined);
    }, CLAIM_EVERY_MS);
    renew.unref();
    holds.begin(number);
    status.begin(number);
    try {
      return await how(parts, job, card, on);
    } finally {
      await owned.save(number, on.onActivity);
      holds.end(number);
      status.end(number);
    }
  } catch (error) {
    return await gotStuck(parts, job, card, on, pauseOf(error, parts.now()));
  } finally {
    if (renew) clearInterval(renew);
    claim?.release();
  }
}

// Stopped while it waited to be mended: the card still says that it is red.
async function leftRed(parts: MergeParts, { number, red }: MergeJob) {
  if (!red) return;
  const words =
    "Stopped, as you asked, before Bolt mended it: nothing was merged.";
  await say(parts, number, [words, ...red.what].join("\n\n"), "mending");
}

// Another computer has the card (then it is theirs, wherever it is on the
// board), a limit to wait out, or an error.
async function gotStuck(
  parts: MergeParts,
  job: MergeJob,
  card: BoardCard,
  on: MergeWatch,
  error: unknown,
): Promise<Ran> {
  if (error instanceof TakenOver) {
    on.onActivity(error.message);
    return {};
  }
  if (error instanceof Paused) {
    await waitedOn(parts.options, card.number, error, {
      onActivity: on.onActivity,
      onPause: on.onPause,
    });
    return { retryAt: error.until, paused: error.reason };
  }
  const why = error instanceof Error ? error.message : String(error);
  // Never left in In progress, where the builder would take it up again.
  if (card.stage === "doing")
    await parts.options.cards.move(card.number, "review");
  await sayHalt(parts, card.number, halt("error", jobOf(job), why));
  return {};
}

// Whether a Resolve got through, or the card is red and leaves the line.
async function walk(
  parts: MergeParts,
  job: MergeJob,
  card: BoardCard,
  on: MergeWatch,
): Promise<Ran> {
  const at = { parts, job, card, on, ...walkTools(parts, job, card, on) };
  const whole = mergeLine(
    parts.options.flow?.(card.labels) ?? FACTORY_LINE,
    job.merge,
  );
  // Before a group is tested, only a clash with main is settled.
  const flow = job.settle ? settling(whole) : whole;
  return await walking(at, async () => {
    const turn = handingToBolt(job, flow, at, stepRunner(at));
    const walked = await walkLine(flow, turn.run);
    const red = turn.red();
    if (red) return { red };
    return { resolved: await ended(at, walked) };
  });
}

// Red tests are Bolt's to fix, beside the line: the walk ends there, and the
// card joins the line again with a new commit. After its rounds it stays red.
function handingToBolt(
  job: MergeJob,
  flow: FlowLine,
  { line, on }: Walk,
  step: RunStep,
) {
  let red: Red | null = null;
  const run: RunStep = async (one, input) => {
    if (one.id !== "fix-checks") return await step(one, input);
    if (on.stopped()) throw new Held(one.name);
    const report = input.report ?? "";
    if ((job.mends ?? 0) >= roundsOf(flow, one.id))
      return { kind: "fail", report };
    red = line.red() ?? {
      report,
      parts: [],
      timedOut: line.timedOut(),
      complete: true,
      narrow: true,
      what: [],
    };
    on.onActivity("Red: Bolt mends it beside the line");
    return { kind: "left" };
  };
  return { run, red: () => red };
}

export const roundsOf = (flow: FlowLine, fixer: string) =>
  flow.fixers.find((one) => one.id === fixer)?.fixes?.rounds ?? 0;
