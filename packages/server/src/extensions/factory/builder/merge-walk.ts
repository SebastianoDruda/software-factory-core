// What a walk over a card in the merge line stands on (merge-run.ts,
// merge-mend.ts): its steps, its run, and what the card is told when the walk
// ends, is stopped or breaks off.

import type { MergePhase } from "../../../api-merging.ts";
import { passedOver } from "../../../log/passed-over.ts";
import type { HaltView } from "../../../halt-view.ts";
import { BuildLine } from "./build-line.ts";
import { BuildRun, readRuns } from "./build-runs.ts";
import { recordedOf } from "./run-outcome.ts";
import { cardCopyName } from "./card-folders.ts";
import { closing } from "./step-closing.ts";
import type { BoardCard } from "./decide.ts";
import { waitForRoom } from "./disk-pause.ts";
import { halt, haltComment } from "./halt-note.ts";
import { withTold } from "./halt-told.ts";
import { Held } from "./holds.ts";
import { stillOpen } from "./merge-open.ts";
import type { MergeJob, Ran } from "./merge-queue.ts";
import type { MergeParts, MergeWatch } from "./merge-run.ts";
import { pushed } from "./merge-settle.ts";
import { clashButton, jobOf, stopSaid } from "./merge-stop.ts";
import { mergeTools, short } from "./merge-tools.ts";
import { TakenOver } from "./owned.ts";
import { markComment, type Note } from "./protocol.ts";
import { lookingAt, withTools } from "./tools-pause.ts";
import { Paused } from "./usage-limit.ts";
import type { RunStep, Walked } from "./walk.ts";

const PHASES: Record<string, MergePhase> = {
  sync: "main",
  "resolve-conflicts": "settling",
  checks: "tests",
  "fix-checks": "fixing",
  "quick-check": "fixing",
  "fix-quick-check": "fixing",
};

// What a walk over the card works with.
export function walkTools(
  parts: MergeParts,
  job: MergeJob,
  card: BoardCard,
  on: MergeWatch,
) {
  const { options } = parts;
  const { number } = card;
  const name = cardCopyName(number);
  const { record, ...before } = cardRun(parts, number, name);
  const step = closing(
    { name, build: () => options.copies.build(number) },
    number,
    record,
    (line) => {
      on.onActivity(line);
    },
  );
  const { at, close } = step;
  const changed: string[] = [];
  const heard = { ...on, onActivity: step.onActivity };
  const tools = mergeTools(parts, job, card, heard, {
    at,
    ...before,
    changed,
    record,
  });
  const line = new BuildLine(tools);
  return { at, record, changed, line, close };
}

export type Walk = { parts: MergeParts; job: MergeJob; card: BoardCard } & {
  on: MergeWatch;
} & ReturnType<typeof walkTools>;

// The walk over the card's line: stopped, or broken off, the card says so.
export async function walking(
  { parts, card, on, line, record }: Walk,
  work: () => Promise<Ran>,
): Promise<Ran> {
  const { options, now } = parts;
  try {
    if (!(await stillOpen(options, card))) {
      await inReview(card, line, "the merge has nothing to merge");
      return {};
    }
    if (on.stopped()) throw new Held("Merge");
    await waitForRoom(options.room ? { room: options.room, now } : {});
    return await work();
  } catch (error) {
    if (error instanceof Held) await stopped(parts, card, line, record);
    else await brokeOff(card, line, error);
    return {};
  } finally {
    record?.finish();
  }
}

// gotStuck says why, and moves the card if this cannot.
async function brokeOff(
  card: BoardCard,
  line: BuildLine,
  error: unknown,
): Promise<never> {
  if (!(error instanceof TakenOver) && !(error instanceof Paused))
    // The error that broke it off is the one thrown, and said.
    await inReview(card, line, "the merge stopped on an error").catch(
      passedOver("A card could not go to Review", { card: card.number }),
    );
  throw error;
}

async function stopped(
  parts: MergeParts,
  card: BoardCard,
  line: BuildLine,
  record: BuildRun | null,
): Promise<void> {
  record?.end("stopped", "Stopped by the owner.", "owner-paused");
  await inReview(card, line, "you stopped the merge");
  const button = clashButton(Boolean(parts.options.codeHost.merge));
  await say(
    parts,
    card.number,
    `Stopped, as you asked: nothing was merged. What was settled so far is kept; **${button}** carries on from there.`,
    "held",
  );
}

// The job's run, and what the card's runs before it left.
function cardRun({ options, now }: MergeParts, number: number, worker: string) {
  const runs = options.runs ? readRuns(options.runs) : [];
  const last = runs.findLast((one) => one.card === number);
  return {
    record: options.runs
      ? new BuildRun(options.runs, number, now, worker, "merge")
      : null,
    kept: { ...last?.kept, again: undefined },
  };
}

// One step of the walk: stopped here when asked, kept in the card's run.
export function stepRunner(walk: Walk): RunStep {
  const { parts, card, on, line, record, close } = walk;
  const { options, holds, status, now } = parts;
  return async (step, input) => {
    if (on.stopped()) throw new Held(step.name);
    holds.step(card.number, step.name);
    status.step(card.number, step.name);
    const phase = PHASES[step.id];
    if (phase) on.phase(phase, filesIn(step.id, input.report));
    record?.begin(step.id);
    const run = withTools(
      lookingAt(options, card, now),
      (s, i: Parameters<typeof line.run>[1]) => line.run(s, i),
    );
    let outcome;
    try {
      outcome = await run(step, input);
    } catch (error) {
      await close();
      throw error;
    }
    await close();
    record?.end(...recordedOf(outcome));
    return outcome;
  };
}

const filesIn = (step: string, report: string | null) =>
  step === "resolve-conflicts" ? report?.split("\n").length : undefined;

export async function ended(
  { parts, job, card, line, changed, at }: Walk,
  walked: Walked,
): Promise<boolean> {
  const { number } = card;
  if (walked.kind === "end" || walked.kind === "left") return false;
  if (walked.kind === "done" && job.settle)
    return await pushed(at, card, async (refused) => {
      await inReview(card, line, "the settled branch could not be pushed");
      await sayHalt(parts, number, halt("push", jobOf(job), refused));
    });
  if (walked.kind === "done") {
    if (job.merge) return false;
    await inReview(card, line, "main was brought in");
    const words = ["Brought in the newest main; all tests pass on it."];
    await say(
      parts,
      number,
      [...words, short(changed)].filter(Boolean).join(" "),
      "caught-up",
    );
    return true;
  }
  // The merge step's rounds ran out: main moved every time.
  const { fail } = walked.kind === "failed" ? walked.step : {};
  if (walked.kind === "failed" && fail && "then" in fail && fail.then) {
    await line.leaveInReview(
      `${walked.report} It happened ${String(fail.rounds + 1)} times`,
    );
    return false;
  }
  const merges = Boolean(parts.options.codeHost.merge);
  const said = stopSaid(walked, job, line.timedOut(), merges);
  await inReview(card, line, said.why);
  await saySaid(parts, card, (await at.build()).path, said);
  return false;
}

// A stop is said with what Mimic reads out of its log.
async function saySaid(
  parts: MergeParts,
  card: BoardCard,
  copy: string,
  said: ReturnType<typeof stopSaid>,
) {
  if (!("halt" in said)) {
    await say(parts, card.number, said.text, said.note);
    return;
  }
  const halt = await withTold(parts.options.claude, copy, card, said.halt);
  await sayHalt(parts, card.number, halt);
}

export async function sayHalt(
  parts: MergeParts,
  number: number,
  why: HaltView,
): Promise<void> {
  await say(parts, number, haltComment(why), "halted");
}

// A card that merges by itself at the end of its build is still in In
// progress: it goes to Review, as it would have, before it is said why.
export async function inReview(
  card: BoardCard,
  line: BuildLine,
  why: string,
): Promise<void> {
  if (card.stage === "doing") await line.leaveInReview(why);
}

export async function say(
  { options }: MergeParts,
  number: number,
  text: string,
  note: Note,
): Promise<void> {
  await options.cards.comment(number, markComment(text, note));
}
