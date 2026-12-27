import assert from "node:assert/strict";
import { test } from "node:test";

import type { Board, Exploration, Thing } from "@software-factory/core";

import { completed } from "../src/extensions/explorations/board-things.ts";
import { cameFrom } from "../src/extensions/explorations/came-from.ts";

// A new card is joined to what it came from, without the kobold saying so.

const fresh = { agreed: false, place: null, by: "kobold" as const };

const card = (id: string, more: Partial<Thing> = {}) =>
  ({
    id,
    kind: "card",
    title: id,
    versions: [{ content: "" }],
    shown: 0,
    ...fresh,
    ...more,
  }) as Thing;

const idea: Thing = { id: "idea", kind: "idea", ...fresh };
const board = (...things: Thing[]): Board => ({ things, links: [] });

test("the newest card before it, else the idea; never a sticky note", () => {
  assert.equal(cameFrom(board(idea), card("card-1")), "idea");
  const note: Thing = { id: "note-1", kind: "note", text: "n", ...fresh };
  assert.equal(
    cameFrom(board(idea, card("card-1"), note), card("card-2")),
    "card-1",
  );
  assert.equal(
    cameFrom(board(idea, card("card-1", { away: true })), card("card-2")),
    "idea",
  );
  assert.equal(cameFrom(board(idea), note), undefined);
  assert.equal(
    cameFrom(board(idea), card("card-1", { by: "person" })),
    undefined,
  );
});

test("what was heard comes to the board joined to the idea, once", () => {
  const exploration = { heard: [{ text: "It fails" }] } as Exploration;
  const first = completed(exploration, board());
  assert.deepEqual(
    first.links.map((l) => [l.from, l.to]),
    [["heard", "idea"]],
  );
  // Taken away, it stays away.
  assert.deepEqual(completed(exploration, { ...first, links: [] }).links, []);
});
