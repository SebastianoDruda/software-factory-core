// What the merge queue (merge-queue.ts) is given.

import type { MergePhase } from "../../../api-merging.ts";
import type { Red } from "./failed-only.ts";
import type { PauseReason } from "./protocol.ts";

export type MergeJob = {
  number: number;
  merge: boolean;
  stopped?: boolean;
  // The cards it is tested with, while they are.
  group?: number[];
  // The cards it was red with: it goes alone from then on.
  redWith?: number[];
  // The second half of a red group: red too when these are merged.
  redUnless?: number[];
  // Only its clash with main is settled, for a group (not kept).
  settle?: boolean;
  // It clashed with main, and let the others go first, once.
  later?: boolean;
  // What it failed: Bolt mends it beside the line, and it is in no run of
  // tests until then.
  red?: Red;
  // The rounds Bolt has had to mend it.
  mends?: number;
};

export type MergeRun = {
  // The job is at this step; in a group, `only` names the card it is about.
  phase: (phase: MergePhase, files?: number, only?: number) => void;
  // Whether Stop was pressed (in a group: on any of its cards, or on one).
  stopped: (number?: number) => boolean;
};

export type Ran = {
  retryAt?: Date;
  resolved?: boolean;
  // Red: it leaves the line, for Bolt to mend.
  red?: Red;
  // Mended: it joins the line again.
  mended?: { mends: number };
  // Why it waits.
  paused?: PauseReason;
};

export type Current = {
  jobs: MergeJob[];
  phase: MergePhase;
  only?: number;
  files?: number;
  stopped: boolean;
};

// How a group ended: the cards that are through (merged, or out of the line),
// the ones that go alone now, red together (`red`) or because no group
// could be made of them, and those that clash and let the others go first
// (`later`). The others stay in line.
export type GroupRan = {
  done: number[];
  alone?: number[];
  later?: number[];
  red?: boolean;
  // Red, and known to be at fault: they leave the line to be mended.
  atFault?: { number: number; red: Red }[];
  retryAt?: Date;
  paused?: PauseReason;
};

export type MergeQueueOptions = {
  // The project's name, for the log.
  project?: string;
  // Where the jobs are kept; none: not kept.
  file: string | undefined;
  // Runs one job; `retryAt` when it only waits (a usage limit), `resolved`
  // when a Resolve got through.
  run: (job: MergeJob, on: MergeRun) => Promise<Ran>;
  // Runs cards tested together, in the line's order; none: one by one.
  runGroup?: (jobs: MergeJob[], on: MergeRun) => Promise<GroupRan>;
  // Mends a red card beside the line (merge-mend.ts).
  mend?: (job: MergeJob, on: MergeRun) => Promise<Ran>;
  // Whether Bolt has a place for one more card, with this many being mended.
  canMend?: (mending: number) => boolean;
  // Ends the job's session and stops it at its next step (holds.ts).
  interrupt: (number: number, why: string) => void;
  onChange: () => void;
  now?: () => Date;
};
