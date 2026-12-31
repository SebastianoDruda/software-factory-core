// The card Doodle still draws stands on the board, joined to what it comes from.

import assert from "node:assert/strict";
import { test } from "node:test";

import type { ExplorationPage } from "../src/api/client.ts";
import {
  DRAWING_NOW,
  withDrawing,
} from "../src/extensions/explorations/board/drawing-now.ts";

const page = (drawing: object | null, things: object[]) =>
  ({
    board: { things, links: [] },
    talk: { drawing },
  }) as unknown as ExplorationPage;
const idea = { id: "idea", kind: "idea" };
const card = { id: "card-1", kind: "card" };
const away = { id: "card-2", kind: "card", away: true };

test("a new card being drawn is on the board, joined to the newest card, else the idea", () => {
  const drawing = { card: null, title: "Who is missing" };
  const { board } = withDrawing(page(drawing, [idea, card, away]));
  assert.equal(board.things.at(-1)?.id, DRAWING_NOW);
  assert.equal(board.links.at(-1)?.from, "card-1");
  assert.equal(withDrawing(page(drawing, [idea])).board.links[0]?.from, "idea");
});

test("nothing is added while none is drawn, or while a card there is changed", () => {
  for (const drawing of [null, { card: "card-1", title: null }]) {
    const now = page(drawing, [idea, card]);
    assert.equal(withDrawing(now), now);
  }
});
