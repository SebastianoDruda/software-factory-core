import assert from "node:assert/strict";
import { test } from "node:test";

import { withoutSent } from "../src/lib/one-at-a-time.ts";

import {
  box,
  fireEvent,
  load,
  send,
  server,
  shown,
  waitFor,
  write,
} from "./mounted.ts";

// A box empties only once what it sent was accepted. Sprocket's windows and
// their boxes are in kept-when-closed.test.ts.

test("what was added after the sent words stays, an edit keeps it all", () => {
  assert.equal(withoutSent("a question", "a question"), "");
  assert.equal(withoutSent("a question and more", "a question"), "and more");
  assert.equal(withoutSent("another one", "a question"), "another one");
  assert.equal(withoutSent("typed meanwhile", ""), "typed meanwhile");
});

test("own words under a question stay until accepted", async () => {
  const OwnWords = await load(
    "/src/extensions/signals/own-words.tsx",
    "OwnWords",
  );
  const answers: ((accepted: boolean) => void)[] = [];
  await shown(OwnWords, () => ({
    label: "Your answer",
    onSend: () => new Promise((done) => answers.push(done)),
  }));
  write("Only on phones");
  fireEvent.click(send());
  fireEvent.click(send());
  assert.equal(answers.length, 1);
  answers[0]?.(false);
  await waitFor(() => {
    assert.equal(send().disabled, false);
  });
  assert.equal(box().value, "Only on phones");
  fireEvent.click(send());
  answers[1]?.(true);
  await waitFor(() => {
    assert.equal(box().value, "");
  });
});
