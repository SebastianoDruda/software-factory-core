import assert from "node:assert/strict";
import { test } from "node:test";

import { sketchMessage } from "../src/extensions/explorations/board/sketch-messages.ts";
import {
  silent,
  SILENT_MS,
  START_MS,
} from "../src/extensions/explorations/board/sketch-watch.ts";

// What the page hears from an interactive sketch, and when it stops one.

const frame = {};
const answer = { kobble: 1, type: "answer", words: "5", state: "{}" };

test("only the sketch's own frame is heard, and only a message that fits", () => {
  assert.deepEqual(
    sketchMessage({ source: frame, data: answer }, frame),
    answer,
  );
  assert.equal(sketchMessage({ source: {}, data: answer }, frame), null);
  assert.equal(sketchMessage({ source: null, data: answer }, null), null);
  for (const data of [
    { ...answer, words: "x".repeat(301) },
    { ...answer, state: "x".repeat(4001) },
    { ...answer, words: "  " },
    { ...answer, kobble: 2 },
    { kobble: 1, type: "go" },
    "answer",
  ])
    assert.equal(sketchMessage({ source: frame, data }, frame), null);
});

const at = {
  now: 20_000,
  checked: 19_000,
  since: 1000,
  heard: 19_900,
  hidden: false,
};

test("a running sketch silent for some seconds is gone; a page held up is not", () => {
  assert.equal(silent(at).gone, false);
  assert.equal(silent({ ...at, heard: at.now - SILENT_MS - 1 }).gone, true);
  const old = { ...at, heard: 1000 };
  assert.equal(silent({ ...old, hidden: true }).gone, false);
  assert.equal(silent({ ...old, checked: 1000 }).gone, false);
});

test("a sketch never heard gets longer to start", () => {
  const starting = { ...at, heard: 0 };
  const after = (ms: number) =>
    silent({ ...starting, since: at.now - ms }).gone;
  assert.equal(after(7000), false);
  assert.equal(after(START_MS + 1), true);
  // Held up: it counts again, and is still not heard.
  assert.deepEqual(silent({ ...starting, hidden: true }), {
    gone: false,
    heard: 0,
    since: at.now,
  });
});
