// A group whose tests were red (merge-group.ts) is searched by halves, so the
// cards that are fine merge soon and only the one that is not goes to Bolt. The
// second half is not tested when the first was merged: together they were red,
// so it holds the fault, and is halved again at once.

import { numbersOf, setGroup } from "./merge-jobs.ts";
import type { MergeJob } from "./merge-queue.ts";

// Marks what the red cards go on as: two groups, or each alone.
export function halve(red: MergeJob[]): void {
  if (red.length <= 2) {
    for (const job of red) alone(job, red);
    return;
  }
  const middle = Math.ceil(red.length / 2);
  const first = red.slice(0, middle);
  const second = red.slice(middle);
  for (const job of first) setGroup(job, numbersOf(first));
  for (const job of second) {
    if (second.length === 1) alone(job, red);
    else {
      setGroup(job, numbersOf(second));
      job.redUnless = numbersOf(first);
    }
  }
}

function alone(job: MergeJob, red: MergeJob[]): void {
  setGroup(job, undefined);
  job.redWith = numbersOf(red).filter((one) => one !== job.number);
}

// After a group ended: a second half whose first half is through holds the
// fault. One whose first half was not may be fine, and is tested.
export function narrowed(
  jobs: MergeJob[],
  ended: number[],
  done: number[],
): void {
  const second = jobs.filter((job) =>
    job.redUnless?.some((one) => ended.includes(one)),
  );
  const [one] = second;
  if (!one) return;
  const through = one.redUnless?.every((number) => done.includes(number));
  for (const job of second) delete job.redUnless;
  const live = second.filter((job) => !job.stopped);
  if (through) halve(live);
}
