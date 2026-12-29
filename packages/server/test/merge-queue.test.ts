import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";

import { MergeQueue } from "../src/extensions/factory/builder/merge-queue.ts";

// Stop holds in the line itself: a stopped job runs once more, as stopped, to
// leave the card as it should be, also after a restart or a wait.

function queueOf(
  file: string,
  answer: (stopped: boolean) => Promise<{ retryAt?: Date }>,
) {
  const ran: boolean[] = [];
  let now = new Date(0);
  const queue = new MergeQueue({
    file,
    run: (_job, on) => {
      ran.push(on.stopped());
      return answer(on.stopped());
    },
    interrupt: () => {},
    onChange: () => {},
    now: () => now,
  });
  const later = () => {
    now = new Date(60_000);
  };
  return { queue, ran, later };
}

const file = () => join(mkdtempSync(join(tmpdir(), "queue-")), "jobs.json");
const never = () => new Promise<{ retryAt?: Date }>(() => {});

test("a restart right after Stop: the job does not run as a merge again", async () => {
  const kept = file();
  const before = queueOf(kept, never);
  before.queue.add(2, true);
  before.queue.stop(2, "The test is done");

  const after = queueOf(kept, () => Promise.resolve({}));
  after.queue.resume();
  await setImmediate();
  assert.deepEqual(after.ran, [true]);
  assert.equal(after.queue.has(2), false);
});

test("Stop on a job waiting out a pause, then a failure: kept until it left the card", async () => {
  let broken = true;
  const { queue, ran, later } = queueOf(file(), (stopped) => {
    if (!stopped) return Promise.resolve({ retryAt: new Date(30_000) });
    return broken
      ? Promise.reject(new Error("out of reach"))
      : Promise.resolve({});
  });
  queue.add(2, true);
  await setImmediate();
  queue.stop(2, "The test is done");
  await setImmediate();
  assert.equal(queue.has(2), true, "not left to the builder");
  queue.wake();
  await setImmediate();
  assert.deepEqual(ran, [false, true], "not over and over at once");

  broken = false;
  later();
  queue.wake();
  await setImmediate();
  assert.deepEqual(ran, [false, true, true]);
  assert.equal(queue.has(2), false);
});

test("Merge again after Stop: a new job, which merges", async () => {
  const { queue, ran } = queueOf(file(), never);
  queue.add(2, true);
  queue.add(3, true);
  queue.stop(3, "The test is done");
  queue.add(3, true);
  await setImmediate();
  assert.equal(queue.of(3)?.after, 2);
  assert.deepEqual(ran, [false, true]);
});

const RED = {
  report: "red",
  parts: [],
  complete: true,
  narrow: true,
  what: [],
};

test("a red card with no place to be mended holds nobody up, and is mended later", async () => {
  const kept = file();
  let places = 0;
  const ran: string[] = [];
  const queue = new MergeQueue({
    file: kept,
    run: (job) => {
      ran.push(`line ${String(job.number)}`);
      return Promise.resolve(
        job.number === 2 && !job.mends ? { red: RED } : {},
      );
    },
    canMend: (mending) => mending < places,
    mend: (job) => {
      ran.push(`mend ${String(job.number)}`);
      return Promise.resolve({ mended: { mends: 1 } });
    },
    interrupt: () => {},
    onChange: () => {},
  });
  queue.add(2, true);
  queue.add(3, true);
  await setImmediate();
  await setImmediate();
  assert.deepEqual(ran, ["line 2", "line 3"]);
  assert.deepEqual(queue.of(2), {
    phase: "fixing",
    queued: true,
    resolve: false,
  });
  assert.equal(queue.working(), false, "a restart waits for no one");

  places = 1;
  queue.wake();
  await setImmediate();
  await setImmediate();
  assert.deepEqual(ran, ["line 2", "line 3", "mend 2", "line 2"]);
  assert.equal(queue.has(2), false);
});

test("Claude's limit while a card is mended: the others go on, and the restart keeps it red", async () => {
  const kept = file();
  const ran: string[] = [];
  const options = {
    file: kept,
    run: (job: { number: number }) => {
      ran.push(`line ${String(job.number)}`);
      return Promise.resolve(job.number === 2 ? { red: RED } : {});
    },
    mend: (job: { number: number }) => {
      ran.push(`mend ${String(job.number)}`);
      return Promise.resolve({ retryAt: new Date(Date.now() + 3_600_000) });
    },
    interrupt: () => {},
    onChange: () => {},
  };
  const queue = new MergeQueue(options);
  queue.add(2, true);
  await setImmediate();
  queue.add(3, true);
  await setImmediate();
  await setImmediate();
  assert.deepEqual(ran, ["line 2", "mend 2", "line 3"]);
  queue.stopWaiting();

  new MergeQueue(options).resume();
  await setImmediate();
  assert.deepEqual(ran.slice(3), ["mend 2"], "not tested as it is");
});
