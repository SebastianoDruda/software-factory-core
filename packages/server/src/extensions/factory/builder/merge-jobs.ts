// What the merge queue (merge-queue.ts) keeps in its file and shows on a card.

import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";

import type { Merging } from "../../../api-merging.ts";
import { logPhase } from "./merge-log.ts";
import type { PauseReason } from "./protocol.ts";
import type {
  Current,
  MergeJob,
  MergeQueueOptions,
  MergeRun,
} from "./merge-options.ts";

export const numbersOf = (jobs: MergeJob[]) => jobs.map((job) => job.number);

export function setGroup(job: MergeJob, group: number[] | undefined): void {
  if (group) job.group = group;
  else delete job.group;
}

// The line with this job at its end.
export const toEnd = (jobs: MergeJob[], job: MergeJob): MergeJob[] => [
  ...jobs.filter((one) => one !== job),
  job,
];

// The line with these at its end, each known to have waited (merge-group.ts).
export function letGoFirst(jobs: MergeJob[], later: number[]): MergeJob[] {
  const behind = jobs.filter((job) => later.includes(job.number));
  for (const job of behind) job.later = true;
  return [...jobs.filter((job) => !behind.includes(job)), ...behind];
}

// The cards that go together from the head of the line: the group kept with
// it, else every card waiting to be merged (but those red before). Only the
// head when there is no such group.
export function together(jobs: MergeJob[], head: MergeJob): MergeJob[] {
  if (!head.merge || head.redWith) return [head];
  const kept = head.group;
  const members = jobs.filter(
    (job) =>
      !job.stopped &&
      job.merge &&
      !job.redWith &&
      !job.red &&
      // Another group's cards stay with it.
      (kept?.includes(job.number) ?? job.group === undefined),
  );
  return members.length > 1 ? members : [head];
}

// A mended card as it is in the line again.
export function backInLine(job: MergeJob, mends: number): MergeJob {
  delete job.red;
  delete job.redWith;
  job.mends = mends;
  return job;
}

// What the card of a job that does not run shows. A red one waits for a place
// of Bolt's, or for Claude's limit; `why`: what the line waits for, for a download
// or a newer Kobble to be said
// again.
export function waiting(
  job: MergeJob,
  after: number | null,
  why: PauseReason | null,
): Merging {
  const resolve = !job.merge;
  if (job.red) return { phase: "fixing", queued: true, resolve };
  return {
    phase: "waiting",
    ...(why === "download" && !after ? { download: true } : {}),
    ...(why === "kobble-older" && !after ? { behind: true } : {}),
    resolve,
    ...(job.redWith ? { redWith: job.redWith } : {}),
    ...(after ? { after } : {}),
  };
}

// What a running job's card shows.
export function shown(current: Current, job: MergeJob): Merging {
  const others = numbersOf(current.jobs).filter((one) => one !== job.number);
  const { phase, files, only } = current;
  const resolve = !job.merge;
  // Settling one card's clash, the others wait for it.
  if (only !== undefined && only !== job.number)
    return { phase: "waiting", resolve, after: only };
  return {
    phase,
    resolve,
    ...(files ? { files } : {}),
    ...(others.length > 0 ? { with: others } : {}),
    ...(job.redWith?.length ? { redWith: job.redWith } : {}),
  };
}

export function readJobs(file: string | undefined): MergeJob[] {
  if (!file || !existsSync(file)) return [];
  try {
    const kept = JSON.parse(readFileSync(file, "utf8")) as { jobs?: unknown };
    return Array.isArray(kept.jobs) ? (kept.jobs as MergeJob[]) : [];
  } catch {
    return [];
  }
}

export function writeJobs(file: string | undefined, jobs: MergeJob[]): void {
  if (!file) return;
  const pending = `${file}.${String(process.pid)}.pending`;
  writeFileSync(pending, JSON.stringify({ jobs }) + "\n");
  renameSync(pending, file);
}

// What a running job says of itself, kept in what is shown of it.
export function watching(
  { project, onChange }: MergeQueueOptions,
  current: Current,
): MergeRun {
  const { jobs } = current;
  return {
    phase: (phase, files, only) => {
      logPhase(project, jobs, only, phase);
      current.phase = phase;
      if (files === undefined) delete current.files;
      else current.files = files;
      if (only === undefined) delete current.only;
      else current.only = only;
      onChange();
    },
    stopped: (number) =>
      number === undefined
        ? current.stopped
        : jobs.some((job) => job.number === number && job.stopped === true),
  };
}
