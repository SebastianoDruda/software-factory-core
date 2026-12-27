import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";

import { ConnectedWork } from "../src/extensions/factory/builder/connect-work.ts";
import { TryIts } from "../src/extensions/factory/try-it/run.ts";
import { available } from "./copy-with-shop.ts";
import { inReview } from "./merge-job-stage.ts";
import { setup } from "./try-out-fixture.ts";

// What each kind of work tells a restart, so none is cut off by one: a
// merge, the builder's jobs, a try-out of Sieve's and Try it. A kobold's
// turn (a talk with Doodle) is in core's model-setting.test.ts.

const REPO = join(import.meta.dirname, "..", "..", "..");

test("a merge under way keeps its card at work, also once another board is connected", async () => {
  const stage = await inReview({ places: 1 });
  stage.work.merges.add(2, true);
  const connected = new ConnectedWork({} as never);
  Object.assign(connected, { working: { work: stage.work } });
  assert.deepEqual(connected.cardsAtWork(), [2]);
  // The board left behind still finishes its job.
  connected.stop();
  assert.equal(connected.builder(), null);
  assert.deepEqual(connected.cardsAtWork(), [2]);
});

test("a try-out of Sieve's is at work from the moment it waits its turn until it ends", async () => {
  let building = true;
  const { tries } = setup({ busy: () => building });
  assert.equal(tries.atWork(), false);
  tries.start("G-1");
  assert.equal(tries.atWork(), true);
  building = false;
  await tries.settled();
  assert.equal(tries.atWork(), false);
});

test("Try it is at work while its card's version starts and runs", async () => {
  const tries = new TryIts({
    project: "/nowhere/project",
    factory: REPO + "/factory",
    available,
    using: {
      copy: () => new Promise(() => {}),
    },
  });
  assert.deepEqual(tries.cardsAtWork(), []);
  tries.start(9);
  assert.deepEqual(tries.cardsAtWork(), [9]);
  await Promise.resolve();
});
