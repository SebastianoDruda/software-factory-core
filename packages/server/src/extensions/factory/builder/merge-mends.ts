// The cards being mended beside the merge line (merge-queue.ts): a red card
// leaves the line, Bolt mends it in its own copy, and it joins the line again
// with a new commit. Each takes a place of Bolt's; with none free, or with
// Claude's limit reached, it waits and holds nobody up.

import * as log from "./merge-log.ts";
import type {
  Current,
  MergeJob,
  MergeQueueOptions,
  Ran,
} from "./merge-options.ts";

type Line = {
  options: MergeQueueOptions;
  now: () => Date;
  // A mend's turn is over.
  ended: (job: MergeJob, ran: Ran, stopped: boolean) => void;
};

export class Mends {
  private readonly line: Line;
  private readonly running = new Map<number, Current>();
  // Those waiting out a limit, until when.
  private readonly notBefore = new Map<number, NodeJS.Timeout>();

  constructor(line: Line) {
    this.line = line;
  }

  count(): number {
    return this.running.size;
  }

  of(number: number): Current | undefined {
    return this.running.get(number);
  }

  // Starts each red card there is a place for.
  start(jobs: MergeJob[], again: () => void): void {
    const { options } = this.line;
    const { mend } = options;
    if (!mend) return;
    for (const job of jobs) {
      const { number } = job;
      if (!job.red || job.stopped) continue;
      if (this.running.has(number) || this.notBefore.has(number)) continue;
      if (options.canMend && !options.canMend(this.running.size)) return;
      this.run(job, mend, again);
    }
  }

  stopWaiting(): void {
    for (const timer of this.notBefore.values()) clearTimeout(timer);
    this.notBefore.clear();
  }

  private run(
    job: MergeJob,
    mend: NonNullable<MergeQueueOptions["mend"]>,
    again: () => void,
  ): void {
    const { options } = this.line;
    const { number } = job;
    const current: Current = { jobs: [job], phase: "fixing", stopped: false };
    this.running.set(number, current);
    log.mergeLog(
      options.project,
      "merge.step",
      number,
      "Red: Bolt mends it beside the line",
    );
    options.onChange();
    void mend(
      { ...job },
      {
        // Whatever step it is at, it is mending; only a clash says more.
        phase: (phase, files) => {
          current.phase = phase === "settling" ? phase : "fixing";
          if (files === undefined) delete current.files;
          else current.files = files;
          options.onChange();
        },
        stopped: () => current.stopped,
      },
    )
      .catch(log.jobFailed(number))
      .then((ran) => {
        this.running.delete(number);
        if (ran.retryAt && !current.stopped)
          this.wait(number, ran.retryAt, again);
        this.line.ended(job, ran, current.stopped);
      });
  }

  private wait(number: number, until: Date, again: () => void): void {
    const timer = setTimeout(
      () => {
        this.notBefore.delete(number);
        again();
      },
      Math.max(1000, until.getTime() - this.line.now().getTime()),
    );
    timer.unref();
    this.notBefore.set(number, timer);
  }
}
