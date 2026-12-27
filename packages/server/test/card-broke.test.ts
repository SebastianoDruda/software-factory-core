import assert from "node:assert/strict";
import { test } from "node:test";

import {
  type Board,
  type Exploration,
  type KobbleStore,
} from "@software-factory/core";

import { applyAct } from "../src/extensions/explorations/board-acts.ts";
import { boardText } from "../src/extensions/explorations/board-things.ts";
import { cardBroke } from "../src/extensions/explorations/sketch-send.ts";
import type { ExplorationTalks } from "../src/extensions/explorations/talks.ts";

void test("a card its frame stopped is told to Doodle once, and again after a repair breaks", () => {
  let board: Board = applyAct(
    { things: [], links: [] },
    { act: "card", title: "Days", content: "<p>Days</p>" },
    "kobold",
  ).board;
  const heard: string[] = [];
  const store = {
    board: () => board,
    saveBoard: (_id: string, next: Board) => (board = next),
  } as unknown as KobbleStore;
  const talks = {
    personDid: (_id: string, words: string) => heard.push(words),
  } as unknown as ExplorationTalks;

  cardBroke(store, talks, "X-1", "card-1");
  cardBroke(store, talks, "X-1", "card-1");
  assert.equal(heard.length, 1);
  assert.match(heard[0] ?? "", /“Days” \(card-1\) stopped working/);
  const exploration = { id: "X-1", title: "T", status: "exploring", heard: [] };
  assert.match(
    boardText(exploration as unknown as Exploration, board),
    /stopped working/,
  );

  board = applyAct(
    board,
    { act: "card", id: "card-1", content: "<p>Repaired</p>" },
    "kobold",
  ).board;
  cardBroke(store, talks, "X-1", "card-1");
  assert.equal(heard.length, 2);
});

void test("a stop an older Kobble saw is not believed: the card runs again, and is marked anew if it still stops", () => {
  const made = applyAct(
    { things: [], links: [] },
    { act: "card", title: "Days", content: "<p>Days</p>" },
    "kobold",
  ).board;
  // As a board written before the update holds it.
  let board: Board = {
    ...made,
    things: made.things.map((thing) =>
      thing.kind === "card" ? { ...thing, broke: thing.shown } : thing,
    ),
  };
  const heard: string[] = [];
  const store = {
    board: () => board,
    saveBoard: (_id: string, next: Board) => (board = next),
  } as unknown as KobbleStore;
  const talks = {
    personDid: (_id: string, words: string) => heard.push(words),
  } as unknown as ExplorationTalks;
  const exploration = { id: "X-1", title: "T", status: "exploring", heard: [] };
  const text = () => boardText(exploration as unknown as Exploration, board);

  assert.doesNotMatch(text(), /stopped working/);
  cardBroke(store, talks, "X-1", "card-1");
  assert.equal(heard.length, 1);
  assert.match(text(), /stopped working/);
});
