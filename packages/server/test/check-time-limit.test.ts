import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { shellWithin } from "../src/checks/shell.ts";
import { alive, until } from "./waiting.ts";

// A check that runs past its time is stopped with all it started and ends
// red. Killing only the shell once left `npm` and its test runner running,
// holding the output open: the check never ended and the card hung in
// "checks" for hours.

const folder = mkdtempSync(join(tmpdir(), "check-time-limit-"));
const pidFile = join(folder, "pid");

test(
  "a check past its time ends red, and what it started is stopped too",
  { skip: process.platform === "win32" },
  async () => {
    // A grandchild that keeps the output open, for longer than a test may last.
    const command = `sleep 300 & echo $! > ${pidFile}; wait`;
    const result = await shellWithin(1000)(folder, command);
    assert.equal(result.ok, false);
    assert.match(result.output, /Stopped after 1 second/);
    // One reason: the stop is its own.
    assert.doesNotMatch(result.output, /did not finish/);
    const grandchild = Number(readFileSync(pidFile, "utf8"));
    assert.ok(grandchild > 0);
    await until(() => !alive(grandchild));
  },
);

test("a check within its time passes with its output", async () => {
  const result = await shellWithin(60_000)(folder, "echo fine");
  assert.equal(result.ok, true);
  assert.match(result.output, /fine/);
});
