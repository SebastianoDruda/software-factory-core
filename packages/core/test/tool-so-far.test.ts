import assert from "node:assert/strict";
import { test } from "node:test";

import { toolSoFar, type ToolWritten } from "../src/agents/events.ts";

test("a tool call is followed while its arguments are written, until the next message", () => {
  const part = (event: object) => ({ type: "stream_event", event });
  const json = (partial_json: string) =>
    part({
      type: "content_block_delta",
      delta: { type: "input_json_delta", partial_json },
    });
  let tool: ToolWritten | null = null;
  const after = (event: ReturnType<typeof part>) =>
    (tool = toolSoFar(event, tool));
  assert.equal(after(json("{}")), null);
  after(
    part({
      type: "content_block_start",
      content_block: { type: "tool_use", name: "card" },
    }),
  );
  after(json('{"title":'));
  assert.deepEqual(after(json(' "A"')), {
    name: "card",
    input: '{"title": "A"',
  });
  // Words and the end of the call leave it: it still has to run.
  const same = tool;
  assert.equal(after(part({ type: "content_block_stop" })), same);
  assert.equal(after(part({ type: "message_start" })), null);
});
