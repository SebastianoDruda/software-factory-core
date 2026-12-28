import assert from "node:assert/strict";
import { test } from "node:test";

import { CLAUDE_UNREACHABLE, describeEvent } from "../src/index.ts";

test("Claude out of reach is said at the first try that gets no answer", () => {
  const retry = (attempt: number, error_status: number | null) =>
    describeEvent(
      { type: "system", subtype: "api_retry", attempt, error_status },
      "/copy",
    );
  assert.deepEqual(retry(1, null), [CLAUDE_UNREACHABLE]);
  assert.deepEqual(retry(2, null), []);
  // Claude answered (too busy): it is not out of reach.
  assert.deepEqual(retry(1, 529), []);
});
