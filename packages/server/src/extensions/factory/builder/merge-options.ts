// What the merge queue (merge-queue.ts) is given.

import type { MergePhase } from "../../../api-merging.ts";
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
  // It clashed with main, or was red, and let the others go first, once.
  later?: boolean;
};

export type MergeRun = {
  // The job is at this step; in a group, `only` names the card it is about.
  phase: (phase: MergePhase, files?: number, only?: number) => void;
  // Whether Stop was pressed (in a group: on any of its cards, or on one).
  stopped: (number?: number) => boolean;
  // Whether another card waits in the line behind it.
  othersWait?: () => boolean;
};

export type Ran = {
  retryAt?: Date;
  resolved?: boolean;
  // Red, and the others go first.
  later?: boolean;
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
  // Ends the job's session and stops it at its next step (holds.ts).
  interrupt: (number: number, why: string) => void;
  onChange: () => void;
  now?: () => Date;
};
