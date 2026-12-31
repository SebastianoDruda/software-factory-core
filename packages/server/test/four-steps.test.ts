import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { test } from "node:test";

import {
  reviewedIn,
  reviewedOf,
} from "../src/extensions/factory/builder/review-note.ts";
import { MERGE_ASK } from "../src/extensions/factory/builder/pull-requests.ts";
import { now, settled } from "./builder-stage.ts";
import { notProven, proven } from "./check-stage.ts";
import { mainMoves } from "./merge-stage.ts";
import { found } from "./pretend-finish.ts";
import { type Walk, walk } from "./walk-stage.ts";

// Build, a quick check, try it, all tests, merge: the same code is never tested
// twice, and Try it is not made again while the product stays as it was. Code
// no test is near to runs all tests in place of the quick check.

// The card waits in Review, main moves, and the owner presses Merge: the
// order of tests and Try it from then on.
async function ownersMerge(
  moved: [file: string, text: string],
  how: Walk = {},
  // What the card's runs keep is left out, as the line before 0.16.6 wrote.
  { before0166 = false } = {},
) {
  const world = await walk({ ...how, merges: false });
  const card = world.kept.get(2);
  assert.equal(card?.stage, "review");
  if (before0166) {
    const file = JSON.parse(readFileSync(world.runs, "utf8")) as {
      runs: { kept?: unknown }[];
    };
    for (const one of file.runs) delete one.kept;
    writeFileSync(world.runs, JSON.stringify(file));
  }
  await mainMoves(world.folder, ...moved);
  card.comments.push({
    author: "owner",
    body: MERGE_ASK,
    at: now(),
    where: "card",
  });
  card.stage = "todo";
  const before = world.order.length;
  await world.work.refresh();
  await settled(world.work);
  return { card, order: world.order.slice(before), prompts: world.prompts };
}

const CLASH: [string, string] = ["app/HELLO.md", "Another hello"];
const CLEAN: [string, string] = ["MOVED.md", "Another card"];

test("the owner's Merge with a clash in the product: tried again, then merged", async () => {
  const { card, order, prompts } = await ownersMerge(CLASH);
  assert.deepEqual(order, ["try", "tests 1"]);
  assert.match(prompts.at(-1) ?? "", /You are asked again: the card was tried/);
  assert.equal(card.stage, "done");
});

test("the owner's Merge with red tests: fixed and merged, not tried again", async () => {
  const { card, order } = await ownersMerge(CLEAN, { red: (run) => run === 1 });
  assert.deepEqual(order, ["tests 1", "tests 2"]);
  assert.equal(card.stage, "done");
});

test("a card in Review from before 0.16.6, merged with a clash: tried again", async () => {
  const { order } = await ownersMerge(CLASH, {}, { before0166: true });
  assert.deepEqual(order, ["try", "tests 1"]);
});

test("after the owner's Merge, Try it asks for changes: Review, with them", async () => {
  const { card, order } = await ownersMerge(CLASH, {
    again: "Say goodbye too.\nSTATUS: back",
  });
  assert.deepEqual(order, ["try"]);
  assert.equal(card.stage, "review");
  assert.match(card.comments.at(-1)?.body ?? "", /Say goodbye too\./);
  // The result from before the change no longer says it is ready.
  assert.equal(reviewedOf(card.comments.at(-1)?.body ?? "")?.word, "broken");
  assert.equal(reviewedIn(card.comments)?.word, "broken");
});

const TWO = [
  proven("It greets."),
  notProven("The page on a phone.", "Not opened."),
];

test("after the owner's Merge, Try it finds something newly open and still says works: merged", async () => {
  const { card } = await ownersMerge(CLASH, {
    again: found({ promises: TWO }),
  });
  assert.equal(card.stage, "done");
});

test("after the owner's Merge, Try it says it needs a person: Review", async () => {
  const { card } = await ownersMerge(CLASH, {
    again: found({ promises: TWO }, "needs-you"),
  });
  assert.equal(card.stage, "review");
  assert.match(card.comments.at(-1)?.body ?? "", /no longer says it works/);
});

test("a card straight through: tried once, then all tests once", async () => {
  const { card, order } = await walk({});
  assert.equal(card?.stage, "done");
  assert.deepEqual(order, ["try", "tests 1"]);
});

test("Try it writes no page: the card does not count as tried or merge on Build's ticks", async () => {
  const { card, order } = await walk({
    builtPage: "- [x] Built and looked at\n",
  });
  assert.equal(card?.stage, "doing");
  assert.ok(order.length > 0 && order.every((one) => one === "try"));
  assert.match(
    card?.comments.at(-1)?.body ?? "",
    /Mimic ended without writing what it tried/,
  );
});

test("a card that waits in Review: tried, and all tests are still to come", async () => {
  const { card, order } = await walk({ merges: false });
  assert.equal(card?.stage, "review");
  assert.deepEqual(order, ["try"]);
  assert.match(
    card.comments.at(-1)?.body ?? "",
    /tried by Mimic; all tests run when you press Merge/,
  );
});

test("no test is near the code: all tests run before it is tried, and only then", async () => {
  const { card, order } = await walk({ code: true });
  assert.equal(card?.stage, "done");
  assert.deepEqual(order, ["tests 1", "try"]);
});

test("Try it writes only in the runs folder: it does not run again", async () => {
  const { card, order } = await walk({
    writes: ["factory/runs/issue-2-note.md"],
  });
  assert.equal(card?.stage, "done");
  assert.deepEqual(order, ["try", "tests 1"]);
});

test("main moved before the merge: tested once with it, not tried again", async () => {
  const { card, order } = await walk({ moves: true });
  assert.equal(card?.stage, "done");
  assert.deepEqual(order, ["try", "tests 1"]);
});

test("red before it is tried: Try it does not start before they are green", async () => {
  const { order } = await walk({
    code: true,
    red: (run) => run === 1,
  });
  assert.deepEqual(order, ["tests 1", "tests 2", "try"]);
});

test("red tests after Try it: it looks again at what the fix touches", async () => {
  const { order, prompts } = await walk({
    merges: false,
    code: true,
    writes: ["app/word.js"],
    red: (run) => run === 2,
  });
  assert.deepEqual(order, ["tests 1", "try", "tests 2", "tests 3", "try"]);
  assert.match(prompts.at(-1) ?? "", /You are asked again: the card was tried/);
  assert.match(prompts.at(-1) ?? "", /The card's page holds this now/);
});

test("red in the merge line after Mimic: fixed once and merged, not tried again", async () => {
  const { card, order } = await walk({
    writes: ["app/WORD.md"],
    red: (run) => run === 1,
  });
  assert.equal(card?.stage, "done");
  assert.deepEqual(order, ["try", "tests 1", "tests 2"]);
});

test("main clashed as a card merged by itself: settled, tested and merged, not tried again", async () => {
  const { card, order } = await walk({ clashes: true });
  assert.equal(card?.stage, "done");
  assert.deepEqual(order, ["try", "tests 1"]);
});
