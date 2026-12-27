import assert from "node:assert/strict";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { holdPlaces } from "../../../scripts/test-ports.ts";

// Every test process takes a set of copy places as it starts. With several
// cards' full runs side by side there are fewer sets than processes: the file
// waits for one, rather than failing before a single test of it ran.

const folder = () => mkdtempSync(join(tmpdir(), "places-"));

test("with every set held, a test process waits until one is free", async () => {
  const marks = folder();
  let asked = 0;
  // The 24 sets are all held the first time round, then the first is free.
  await holdPlaces(marks, {
    take: () => Promise.resolve(++asked > 24),
    wait: { forMs: 60_000, everyMs: 1 },
  });

  assert.equal(asked, 25);
  assert.ok(existsSync(join(marks, "1")), "the others' places are marked");
  assert.ok(!existsSync(join(marks, "25")), "its own are not");
});

test("a set that never comes free is said after the wait", async () => {
  await assert.rejects(
    holdPlaces(folder(), {
      take: () => Promise.resolve(false),
      wait: { forMs: 5, everyMs: 1 },
    }),
    /No free copy places/,
  );
});
