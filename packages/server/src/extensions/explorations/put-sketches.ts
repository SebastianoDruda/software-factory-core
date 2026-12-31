// Sketches drawn before an exploration starts (Doodle thought ahead on a
// ticket), put on its board as Doodle's own drawings: the ways side by side,
// the one the team picked agreed, the others still to pick instead.

import type { Exploration, KobbleStore } from "@software-factory/core";

import type { Sketched } from "../../plugs/ideas.ts";
import { applyAct } from "./board-acts.ts";
import { completed } from "./board-things.ts";
import type { Way } from "./drawings.ts";

const WAYS: Way[] = ["A", "B", "C", "D"];

export function putSketches(
  store: KobbleStore,
  exploration: Exploration,
  sketches: readonly Sketched[],
): void {
  if (sketches.length === 0) return;
  let board = completed(exploration, store.board(exploration.id));
  sketches.forEach(({ title, html, way, picked }, at) => {
    const letter = way ? WAYS[at] : undefined;
    board = applyAct(
      board,
      {
        act: "drawing",
        title,
        drawing: { form: "html", html },
        ...(letter ? { way: letter } : {}),
      },
      "kobold",
    ).board;
    const made = board.things.at(-1);
    if (picked && made)
      board = applyAct(
        board,
        { act: "react", id: made.id, reaction: "yes" },
        "person",
      ).board;
  });
  store.saveBoard(exploration.id, board);
}
