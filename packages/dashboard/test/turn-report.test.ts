import assert from "node:assert/strict";
import { test } from "node:test";

import {
  board,
  fireEvent,
  openCard,
  press,
  says,
  screen,
  sentTo,
} from "./turn-stage.ts";

// The report of a finished card that waits for the owner: Mimic's words, Merge
// without asking twice, and Send back with its draft.

test("a card Mimic says needs you: its report, and Merge without asking twice", async () => {
  const sent = await board({
    verdict: {
      word: "needs you",
      say: "Works, but slower than planned",
      gets: "The list opens in one go.",
      advice: "Merge it: what was slow is fast now.",
      change: "Make the start faster.",
    },
  });
  assert.equal(says(/Works, but slower than planned/), 1);
  openCard();
  assert.equal(says(/The list opens in one go\./), 1);
  assert.equal(says(/Merge it: what was slow is fast now\./), 1);
  assert.equal(says(/Only partly tried/), 1);
  press("Merge");
  await sentTo(sent, /factory\/merge$/);
  assert.deepEqual(sent[0]?.[1], { number: 7, anyway: true });
});

test("Send back opens with Mimic's draft, and sends it as changed", async () => {
  const sent = await board({
    verdict: { word: "needs you", say: "Slow", change: "Make it faster." },
  });
  openCard();
  press("Send back");
  assert.deepEqual(sent, []);
  const field = screen.getByLabelText<HTMLTextAreaElement>(
    /What should be different/,
  );
  assert.equal(field.value, "Make it faster.");
  fireEvent.change(field, { target: { value: "Twice as fast." } });
  press("Send back");
  await sentTo(sent, /factory\/change$/);
  assert.deepEqual(sent[0]?.[1], { number: 7, text: "Twice as fast." });
});
