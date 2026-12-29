// A stopped job leaves its card (merge-queue.ts): it runs once more, as
// stopped, beside the line. When that fails, or has to wait, the job stays,
// and a later reading of the board tries again.

import type { MergeJob, MergeQueueOptions } from "./merge-options.ts";

// How soon a stopped job that could not leave its card tries again.
const LEAVE_AGAIN_MS = 30_000;

type Line = {
  run: MergeQueueOptions["run"];
  now: () => Date;
  remove: (job: MergeJob) => void;
  // It left, or could not: the line goes on.
  after: () => void;
};

export class Leaving {
  private readonly line: Line;
  // The stopped jobs leaving their cards now.
  private readonly going = new Set<MergeJob>();
  // When one that could not may try again: never at once, or each reading of
  // the board it asks for would start it over.
  private readonly notBefore = new Map<MergeJob, number>();

  constructor(line: Line) {
    this.line = line;
  }

  any(): boolean {
    return this.going.size > 0;
  }

  // Whether it may be tried again by now.
  due(job: MergeJob): boolean {
    return this.line.now().getTime() >= (this.notBefore.get(job) ?? 0);
  }

  forget(job: MergeJob): void {
    this.notBefore.delete(job);
  }

  start(job: MergeJob): void {
    if (this.going.has(job)) return;
    this.going.add(job);
    void this.line
      .run({ ...job }, { phase: () => {}, stopped: () => true })
      .then(
        (ran) => {
          if (ran.retryAt) this.notBefore.set(job, ran.retryAt.getTime());
          else this.line.remove(job);
        },
        () => {
          this.notBefore.set(job, this.line.now().getTime() + LEAVE_AGAIN_MS);
        },
      )
      .finally(() => {
        this.going.delete(job);
        this.line.after();
      });
  }
}
