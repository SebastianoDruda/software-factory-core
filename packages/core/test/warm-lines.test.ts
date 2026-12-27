import assert from "node:assert/strict";
import { test } from "node:test";

import { failedWhy } from "../src/agents/warm-lines.ts";

test("a failed turn says why in the log: one short line, without keys", () => {
  assert.equal(
    failedWhy("Claude usage limit reached\nand a longer account of it"),
    "Its turn failed: Claude usage limit reached",
  );
  assert.equal(failedWhy(undefined), "Its turn failed");
  assert.ok(failedWhy("x".repeat(500)).length < 200);
  assert.ok(
    !failedWhy("Invalid key sk-ant-api03-abcdefghij1234567890").includes("abc"),
  );
});
