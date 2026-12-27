import assert from "node:assert/strict";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { holdPlaces, tryFor } from "../../../scripts/test-ports.ts";

// Every test process takes a set of copy places as it starts. With several
// cards' full runs side by side there are fewer sets than processes: the file
// waits for one, rather than failing before a single test of it ran.

test("a test process that finds no free places waits for one", async () => {
  let tries = 0;
  const freedOnTheThird = () => Promise.resolve(++tries === 3);
  assert.equal(await tryFor(freedOnTheThird, 10_000, 1), true);
  assert.equal(tries, 3);
});

test("it gives up when none is freed in time", async () => {
  assert.equal(await tryFor(() => Promise.resolve(false), 20, 1), false);
});

test("with every set held, the places it gets later are its own", async () => {
  const marks = mkdtempSync(join(tmpdir(), "places-"));
  let asked = 0;
  // The 24 sets are all held the first time round, then the first is free.
  await holdPlaces(marks, { take: () => Promise.resolve(++asked > 24) });

  assert.equal(asked, 25);
  assert.ok(existsSync(join(marks, "1")), "the others' places are marked");
  assert.ok(!existsSync(join(marks, "25")), "its own are not");
});
