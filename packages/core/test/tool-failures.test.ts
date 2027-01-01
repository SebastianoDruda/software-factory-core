import assert from "node:assert/strict";
import { test } from "node:test";

import {
  describeCalls,
  describeEvent,
  TOOL_FAILED,
} from "../src/agents/activity.ts";

const workspace = "/work/build";

function answer(
  content: string | { type: string; text: string }[],
  isError: boolean,
) {
  return {
    type: "user",
    message: {
      content: [{ type: "tool_result", is_error: isError, content }],
    },
  };
}

test("a tool that answered with an error is a line of its own, with why", () => {
  assert.deepEqual(
    describeEvent(
      answer([{ type: "text", text: "board.json does not fit:\n bad" }], true),
      workspace,
    ),
    [`${TOOL_FAILED}board.json does not fit: bad`],
  );
  assert.deepEqual(
    describeEvent(answer("Too long, so said short", true), workspace),
    [`${TOOL_FAILED}Too long, so said short`],
  );
  assert.deepEqual(describeEvent(answer("Fine", false), workspace), []);
});

test("a tool call and its refusal carry the same id", () => {
  const called = {
    type: "assistant",
    message: {
      content: [
        { type: "text", text: "I try." },
        { type: "tool_use", id: "toolu_1", name: "mcp__setup__card" },
      ],
    },
  };
  assert.deepEqual(describeCalls(called, workspace), [
    { line: "I try." },
    { line: "Using card (setup)", call: "toolu_1" },
  ]);
  const refused = {
    type: "user",
    message: {
      content: [
        {
          type: "tool_result",
          tool_use_id: "toolu_1",
          is_error: true,
          content: "No such thing",
        },
      ],
    },
  };
  assert.deepEqual(describeCalls(refused, workspace), [
    { line: `${TOOL_FAILED}No such thing`, call: "toolu_1" },
  ]);
});
