// The copy places each test process holds (scripts/test-ports.ts): with many
// cards' full runs at once every set can be taken for a moment, and a test
// file then waits for one instead of failing.

import assert from "node:assert/strict";
import { mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { holdPlaces } from "../../../scripts/test-ports.ts";

const folder = () => mkdtempSync(join(tmpdir(), "places-"));

test("a test process waits for places when every set is taken", async () => {
  const places = folder();
  let looks = 0;
  await holdPlaces(places, {
    // Taken for the first round of looking, then the first set is free.
    take: () => Promise.resolve(++looks > 24),
    everyMs: 1,
  });
  assert.equal(looks, 25);
  assert.ok(readdirSync(places).length > 0);
});

test("a test process gives up when no set comes free", async () => {
  await assert.rejects(
    holdPlaces(folder(), {
      take: () => Promise.resolve(false),
      waitMs: 20,
      everyMs: 1,
    }),
    /No free copy places/,
  );
});
