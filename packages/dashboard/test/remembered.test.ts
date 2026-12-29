import assert from "node:assert/strict";
import { test } from "node:test";

import { rememberedIn } from "../src/extensions/explorations/remembered.ts";

const message = (memory: object[]) =>
  ({ from: "coach", text: "", memory }) as never;
const line = (words: string, more: object = {}) => ({
  kind: "remembered",
  path: "docs/design/components/button.md",
  line: words,
  ...more,
});

test("what will be remembered: each line once, the newest words, none taken out", () => {
  const kept = rememberedIn([
    message([line("Buttons are blue."), { kind: "held", folder: "facts" }]),
    message([line("Buttons are grey.", { was: "Buttons are blue." })]),
    message([line("Buttons are grey."), line("Big.", { forgotten: true })]),
  ]);
  assert.deepEqual(
    kept.map((one) => one.line),
    ["Buttons are grey."],
  );
  assert.deepEqual(rememberedIn([message([])]), []);
});
