import assert from "node:assert/strict";
import { test } from "node:test";

import { holdPlaces } from "../../../scripts/test-ports.ts";

// The copy places a test process takes: with every set held by the runs of
// other cards, it waits for one instead of failing.

test("a test process waits for a free set of places", async () => {
  let looks = 0;
  await holdPlaces("unused", 60_000, () => Promise.resolve(++looks === 2));
  assert.equal(looks, 2);
});

test("it gives up when none comes free in time", async () => {
  await assert.rejects(
    holdPlaces("unused", 0, () => Promise.resolve(false)),
    /No free copy places/,
  );
});
