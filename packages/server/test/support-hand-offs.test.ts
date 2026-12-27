import assert from "node:assert/strict";
import { test } from "node:test";

import type { HandOffState } from "@software-factory/core";

import { SupportHandOffs } from "../src/kobble/support-hand-offs.ts";

// What Sprocket hands to Bolt shows as a card that changes: on its way,
// then what came of it, with Try again when it failed.

const settled = () => new Promise((resolve) => setTimeout(resolve, 5));

test("a hand-off of Sprocket's goes from on its way to done, and a failed one can be tried again", async () => {
  let changes = 0;
  const handOffs = new SupportHandOffs(() => {
    changes++;
  });
  let tries = 0;
  const id = handOffs.start((): Promise<HandOffState> => {
    tries++;
    return tries === 1
      ? Promise.reject(new Error("GitHub did not answer."))
      : Promise.resolve({ state: "done", card: 12 });
  });
  assert.deepEqual(handOffs.view()[id], { state: "sending" });
  assert.throws(() => {
    handOffs.again(id);
  }, /nothing to try again/);
  await settled();
  assert.deepEqual(handOffs.view()[id], {
    state: "failed",
    why: "GitHub did not answer.",
  });
  handOffs.again(id);
  await settled();
  assert.deepEqual(handOffs.view()[id], { state: "done", card: 12 });
  assert.equal(changes, 4);
  handOffs.clear();
  assert.deepEqual(handOffs.view(), {});
});
