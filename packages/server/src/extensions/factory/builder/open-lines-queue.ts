// Run the checks: Mimic tries what is still open on a card in Review, on the
// computer where it was pressed, without building anything again. One job per
// card; each takes one of the builder's places and waits for one when they are
// full. What was asked and what was seen so far are kept in a file beside the
// runs, so it carries on after a restart. Stop takes a waiting job out, or
// ends the session: what was seen before it is kept.

import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";

import { logEvent } from "@software-factory/core";

import type { OpenRun } from "../../../page-view.ts";
import { Refused } from "../../../refused.ts";
import type { LineResult } from "./open-lines.ts";

export type OpenJob = {
  number: number;
  // The words of the lines asked for, as they were at the press.
  lines: string[];
  // What was seen so far, by the line's words.
  results: Record<string, LineResult>;
  stopped?: boolean;
};

// Stop can come at any wait of a run: asked again after each.
export function stopIfAsked(job: OpenJob, stop: Error): void {
  if (job.stopped) throw stop;
}

export type OpenRan = {
  // It only waits (a usage limit): tried again then.
  retryAt?: Date;
};

export type OpenQueueOptions = {
  project?: string;
  // Where the jobs are kept; none: not kept.
  file: string | undefined;
  // Runs one job, until it is over or only waits. `keep` writes what was seen.
  run: (job: OpenJob, keep: () => void) => Promise<OpenRan>;
  // Whether one more may start, with this many running.
  canStart: (running: number) => boolean;
  // Ends the job's session (holds.ts).
  interrupt: (number: number, why: string) => void;
  // A job is in line: the card is marked for the other computers.
  asked: (number: number, count: number) => void;
  // A job is out of line: the card is no longer marked as tried.
  done: (number: number) => void;
  onChange: () => void;
  now?: () => Date;
};

export class OpenLinesQueue {
  private readonly options: OpenQueueOptions;
  private jobs: OpenJob[];
  private readonly active = new Set<number>();
  private readonly notBefore = new Map<number, number>();
  private timer: NodeJS.Timeout | null = null;

  constructor(options: OpenQueueOptions) {
    this.options = options;
    this.jobs = readJobs(options.file);
  }

  // Carries on with what was asked before a restart; a stopped one only
  // writes what it saw.
  resume(): void {
    for (const job of this.jobs)
      this.options.asked(job.number, job.lines.length);
    this.pump();
  }

  stopWaiting(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  // Asked again while it is there, nothing changes.
  add(number: number, lines: string[]): void {
    if (this.has(number)) return;
    this.jobs.push({ number, lines, results: {} });
    this.keep();
    logEvent({
      what: "checks-run.asked",
      why: `Mimic was asked to try ${String(lines.length)} open lines`,
      card: number,
      project: this.options.project,
    });
    this.options.asked(number, lines.length);
    this.options.onChange();
    this.pump();
  }

  stop(number: number): void {
    const job = this.jobs.find((one) => one.number === number);
    if (!job) throw new Refused(`Mimic is not trying #${String(number)}.`);
    job.stopped = true;
    this.keep();
    if (this.active.has(number)) {
      this.options.interrupt(number, "The owner pressed Stop");
      return;
    }
    // Waiting: out of line, and what was seen is written (the run does).
    this.notBefore.delete(number);
    this.pump();
  }

  has(number: number): boolean {
    return this.jobs.some((one) => one.number === number);
  }

  // How many run now, each in one of the builder's places.
  running(): number {
    return this.active.size;
  }

  numbers(): number[] {
    return this.jobs.map((one) => one.number);
  }

  of(number: number): OpenRun | null {
    const job = this.jobs.find((one) => one.number === number);
    if (!job) return null;
    return {
      phase: this.active.has(number) ? "running" : "waiting",
      count: job.lines.length,
      computer: null,
    };
  }

  // Starts what may start: a stopped one at once (it only writes down), the
  // rest in the order asked, while there is room.
  pump(): void {
    const now = this.now();
    for (const job of this.jobs) {
      if (this.active.has(job.number)) continue;
      if (!job.stopped) {
        if ((this.notBefore.get(job.number) ?? 0) > now) continue;
        if (!this.options.canStart(this.active.size)) continue;
      }
      this.start(job);
    }
  }

  private start(job: OpenJob): void {
    this.active.add(job.number);
    this.notBefore.delete(job.number);
    this.options.onChange();
    void this.options
      .run(job, () => {
        this.keep();
      })
      .catch((error: unknown): OpenRan => {
        logEvent({
          what: "checks-run.ended",
          why: error instanceof Error ? error.message : String(error),
          card: job.number,
          project: this.options.project,
          outcome: "failed",
        });
        return {};
      })
      .then(({ retryAt }) => {
        this.active.delete(job.number);
        if (retryAt) this.wait(job.number, retryAt);
        else {
          this.jobs = this.jobs.filter((one) => one !== job);
          this.keep();
          this.options.done(job.number);
        }
        this.options.onChange();
        this.pump();
      });
  }

  private wait(number: number, until: Date): void {
    this.notBefore.set(number, until.getTime());
    this.stopWaiting();
    this.timer = setTimeout(
      () => {
        this.timer = null;
        this.pump();
      },
      Math.max(1000, until.getTime() - this.now()),
    );
    this.timer.unref();
  }

  private now(): number {
    return (this.options.now?.() ?? new Date()).getTime();
  }

  private keep(): void {
    const { file } = this.options;
    if (!file) return;
    const pending = `${file}.${String(process.pid)}.pending`;
    writeFileSync(pending, `${JSON.stringify({ jobs: this.jobs })}\n`);
    renameSync(pending, file);
  }
}

function readJobs(file: string | undefined): OpenJob[] {
  if (!file || !existsSync(file)) return [];
  try {
    const kept = JSON.parse(readFileSync(file, "utf8")) as { jobs?: unknown };
    return Array.isArray(kept.jobs) ? (kept.jobs as OpenJob[]) : [];
  } catch {
    return [];
  }
}
