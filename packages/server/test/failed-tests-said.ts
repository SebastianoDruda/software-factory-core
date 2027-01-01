// What Node's test runner says of a run whose tests failed, as the checks
// read it (checks/test-marks.ts).

export const TIMED_OUT = "  'test timed out after 120000ms'";
export const WRONG =
  "  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal";

export const failedTestsSaid = (...messages: string[]) =>
  [
    `ℹ fail ${String(messages.length)}`,
    "✖ failing tests:",
    ...messages.flatMap((said, at) => [
      "",
      `test at test/till.test.ts:${String(at + 1)}:1`,
      `✖ test ${String(at + 1)} (5ms)`,
      said,
    ]),
  ].join("\n");
