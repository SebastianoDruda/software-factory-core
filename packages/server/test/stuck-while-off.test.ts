import assert from "node:assert/strict";
import { test } from "node:test";

import { STUCK_LABEL, withPlan } from "../src/cards/cards.ts";
import type { BoardWork } from "../src/extensions/factory/builder/board-work.ts";
import { markComment } from "../src/extensions/factory/builder/protocol.ts";
import {
  type Kept,
  now,
  pretendClaude,
  project,
  setUp,
} from "./builder-stage.ts";

// With the builder and the coach off, the stuck cards are still listed and
// answered; nothing is built and no card moves by itself.

const stuck = (stage: Kept["stage"], question = "Which greeting?"): Kept => ({
  title: "A greeting",
  stage,
  body: withPlan("Say hello.", "Add HELLO.md."),
  comments: [
    {
      author: "me",
      body: markComment(question, "question"),
      at: now(),
      where: "card",
    },
  ],
  labels: [STUCK_LABEL],
});

const listed = (work: BoardWork) =>
  work.view().stuck?.map((one) => one.number) ?? [];

async function off(kept: Map<number, Kept>) {
  const { copy } = await project();
  const { claude, prompts } = pretendClaude(() => "Done.\nSTATUS: done");
  return { ...setUp(kept, claude, copy, []), prompts };
}

test("with the builder off, stuck cards are listed with their question, and leave when closed or handed back elsewhere", async () => {
  const kept = new Map([
    [2, stuck("backlog")],
    [3, stuck("doing")],
    [4, stuck("review")],
  ]);
  const { work, board } = await off(kept);
  await work.refresh();
  assert.deepEqual(listed(work), [2, 3, 4]);
  assert.match(work.view().stuck?.[0]?.text ?? "", /Which greeting\?/);
  assert.deepEqual(work.view().asking, []);

  // One that got stuck since (switched off meanwhile) is seen too.
  kept.set(5, stuck("backlog"));
  Object.assign(kept.get(2) ?? {}, { closed: true });
  Object.assign(kept.get(3) ?? {}, { stage: "todo" });
  await work.refresh();
  work.stop();
  assert.deepEqual(listed(work), [4, 5]);
  assert.deepEqual(board.said, []);
});

test("answered with the builder off, a stuck card goes to To do and nothing is built", async () => {
  const kept = new Map([[2, stuck("backlog")]]);
  const { work, board, prompts } = await off(kept);
  await work.refresh();
  await work.answer(2, "Say hi.");
  await work.refresh();
  work.stop();
  assert.equal(kept.get(2)?.stage, "todo");
  assert.equal(kept.get(2)?.comments.at(-1)?.body, "Say hi.");
  assert.deepEqual(listed(work), []);
  // The card in To do says the answer is on it, as with the builder on.
  const card = work.view().cards.find((one) => one.number === 2);
  assert.equal(card?.hint, true);
  assert.equal(card.answered, "Say hi.");
  assert.deepEqual(board.said, ["#2 → todo"]);
  assert.equal(work.busy(), false);
  assert.equal(prompts.length, 0);
});

test("with the builder off, a card that has not changed is not read again", async () => {
  const kept = new Map([
    [2, stuck("backlog")],
    [3, { ...stuck("review"), labels: [] }],
    [4, { ...stuck("doing"), labels: [] }],
    [5, { ...stuck("backlog"), labels: [] }],
  ]);
  const { work, board } = await off(kept);
  const { list, show } = board.cards;
  board.cards.list = async () =>
    (await list()).map((card) => ({ ...card, changedAt: "1" }));
  const read: number[] = [];
  board.cards.show = (number, card) => {
    read.push(number);
    return show(number, card);
  };
  await work.refresh();
  await work.refresh();
  work.stop();
  assert.deepEqual(
    read.toSorted((a, b) => a - b),
    [2, 3, 4],
  );
});
