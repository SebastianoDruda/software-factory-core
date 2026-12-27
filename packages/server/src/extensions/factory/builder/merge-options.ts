// What the merge queue (merge-queue.ts) is given.

import type { GroupRan, MergeJob, MergeRun, Ran } from "./merge-queue.ts";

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
