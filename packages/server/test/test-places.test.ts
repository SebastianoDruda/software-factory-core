import assert from "node:assert/strict";
import { test } from "node:test";

import { tryFor } from "../../../scripts/test-ports.ts";

test("a test process that finds no free places waits for one", async () => {
  let tries = 0;
  const freedOnTheThird = () => Promise.resolve(++tries === 3);
  assert.equal(await tryFor(freedOnTheThird, 10_000, 1), true);
  assert.equal(tries, 3);
});

test("it gives up when none is freed in time", async () => {
  assert.equal(await tryFor(() => Promise.resolve(false), 20, 1), false);
});
