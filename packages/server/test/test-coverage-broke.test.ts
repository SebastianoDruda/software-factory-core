// A run in which every test passed is not red for a coverage file Node could
// not read (card #1165).

import assert from "node:assert/strict";
import { test } from "node:test";

import { onlyCoverageBroke } from "../../../scripts/test-coverage-broke.ts";

const said = (fail: number, warning = true) =>
  [
    ...(warning
      ? [
          "ℹ Warning: Could not report code coverage. Error [ERR_OPERATION_FAILED]: coverage file is empty",
        ]
      : []),
    "ℹ tests 12",
    "ℹ pass 12",
    `ℹ fail ${String(fail)}`,
    "ℹ cancelled 0",
  ].join("\n");

test("every test passed and only the coverage could not be read", () => {
  assert.equal(onlyCoverageBroke(said(0)), true);
});

test("a failed test, too little coverage or a crash stay red", () => {
  assert.equal(onlyCoverageBroke(said(1)), false);
  assert.equal(onlyCoverageBroke(said(0, false)), false);
  assert.equal(onlyCoverageBroke("Could not report code coverage"), false);
});
