import assert from "node:assert/strict";
import { test } from "node:test";

import { readFailures } from "../src/checks/test-marks.ts";
import { failedTestsSaid, TIMED_OUT, WRONG } from "./failed-tests-said.ts";

// Whether every test a run says failed only ran out of time.

const outOfTime = (output: string) => readFailures(output).outOfTime;

test("each runner's own time limit, and a wait that gave up", () => {
  const late = [
    failedTestsSaid(TIMED_OUT, "  Error: Timed out waiting: the merge."),
    failedTestsSaid(
      "  AssertionError [ERR_ASSERTION]: Timed out waiting: did not happen",
    ),
    [
      " FAIL  src/till.test.ts > pays",
      " FAIL  src/till.test.ts > refunds",
      "Error: Test timed out in 5000ms.",
      "      Tests  2 failed (2)",
    ].join("\n"),
    [
      "FAIL src/till.test.ts",
      "  ● pays",
      "",
      '    thrown: "Exceeded timeout of 5000 ms for a test.',
      "Tests:       1 failed, 1 total",
    ].join("\n"),
    [
      "  1) [chromium] › e2e/till.spec.ts:3:1 › pays ────────",
      "",
      "    Test timeout of 30000ms exceeded.",
      "  1 failed",
    ].join("\n"),
  ];
  for (const output of late) assert.equal(outOfTime(output), true, output);
});

test("one failure that is something else, or that can't be told", () => {
  const other = [
    // A real failure among the time-outs.
    failedTestsSaid(TIMED_OUT, WRONG),
    // An expectation that waited and never saw its thing.
    [
      "  1) [chromium] › e2e/till.spec.ts:3:1 › pays ────────",
      "",
      "    Error: Timed out 5000ms waiting for expect(locator).toBeVisible()",
      "  1 failed",
    ].join("\n"),
    // More failed than could be read.
    `${failedTestsSaid(TIMED_OUT)}\nℹ cancelled 1`,
    // Something else failed beside the tests.
    `${failedTestsSaid(TIMED_OUT)}\nsrc/a.ts(1,1): error TS2322: no`,
    // No test named at all.
    "Stopped after an hour.",
    "",
  ];
  for (const output of other) assert.equal(outOfTime(output), false, output);
});
