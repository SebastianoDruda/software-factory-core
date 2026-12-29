import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";
import { test } from "node:test";

import { CLAUDE_UNREACHABLE, WarmClaude } from "../src/index.ts";
import { base } from "./pretend-claude.ts";

// A run says when Claude answers, so a wait for Claude ends on an answer and
// on nothing else. The events of a failed try are as Claude Code 2 printed
// them with its address refused.

const FAILED = "API Error: Connection refused (ECONNREFUSED)";

const OUT_OF_REACH = [
  { type: "system", subtype: "init" },
  { type: "system", subtype: "api_retry", attempt: 1, error_status: null },
  { type: "system", subtype: "api_retry", attempt: 2, error_status: null },
  {
    type: "assistant",
    error: "server_error",
    message: {
      model: "<synthetic>",
      content: [{ type: "text", text: FAILED }],
    },
  },
  { type: "result", subtype: "success", is_error: true, result: FAILED },
];

async function heardFrom(events: object[]) {
  const stdout = new PassThrough();
  const child = Object.assign(new EventEmitter(), {
    stdin: new PassThrough(),
    stdout,
    stderr: new PassThrough(),
    kill() {
      stdout.end();
      return true;
    },
  });
  const warm = new WarmClaude("claude", { start: () => child });
  const seen: string[] = [];
  const turn = warm.run({
    ...base,
    prompt: "Build it",
    session: { id: "s-1", resume: false },
    onActivity: (line) => seen.push(line),
    onAnswer: () => seen.push("answer"),
  });
  for (const event of events) stdout.write(`${JSON.stringify(event)}\n`);
  await turn;
  warm.stop("The test is done");
  return seen;
}

test("a try that never gets through is no answer", async () => {
  const seen = await heardFrom(OUT_OF_REACH);
  assert.ok(seen.includes(CLAUDE_UNREACHABLE));
  assert.ok(!seen.includes("answer"));
});

test("Claude's reply is an answer", async () => {
  const seen = await heardFrom([
    ...OUT_OF_REACH.slice(0, 2),
    { type: "stream_event", event: { type: "message_start" } },
    { type: "result", subtype: "success", result: "Built." },
  ]);
  assert.deepEqual(seen.slice(0, 3), [
    "Getting started",
    CLAUDE_UNREACHABLE,
    "answer",
  ]);
});
