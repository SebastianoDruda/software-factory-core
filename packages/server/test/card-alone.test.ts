import assert from "node:assert/strict";
import { test } from "node:test";

import type { Cli } from "../src/github-cli.ts";
import { shownNow } from "../src/cards/shown-now.ts";
import { githubCards } from "../src/extensions/github/cards.ts";
import { SeenBoard } from "../src/extensions/github/seen-board.ts";
import { BOARD, pretendGitHub } from "./pretend-github.ts";

// One card of a GitHub board is read alone: its column and place come from
// the board as last read, its text and comments from GitHub.

function counted(cli: Cli) {
  const asked = { boardReads: 0, moves: 0 };
  return {
    asked,
    cli: {
      ...cli,
      run: (...args: Parameters<Cli["run"]>) => {
        const words = args[0].join(" ");
        if (words.includes("items(first")) asked.boardReads++;
        if (words.includes("updateProjectV2ItemFieldValue")) asked.moves++;
        return cli.run(...args);
      },
    } satisfies Cli,
  };
}

test("what Kobble does to a card keeps what it last read right, without reading the board again", async () => {
  const github = pretendGitHub();
  const { cli, asked } = counted(github.cli);
  const cards = githubCards(cli, BOARD);
  await cards.list();
  const reads = asked.boardReads;

  await cards.move(3, "todo");
  assert.equal((await cards.show(3)).stage, "todo");
  await cards.close?.(3, "done");
  assert.equal((await cards.show(3)).closed, true);
  assert.equal(asked.boardReads, reads);
});

test("a move checks the card's column on GitHub: one there already is left, and a button reads where it is now", async () => {
  const github = pretendGitHub();
  const { cli, asked } = counted(github.cli);
  const cards = githubCards(cli, BOARD);
  await cards.list();
  // Moved on GitHub by somebody else, after that reading.
  await githubCards(github.cli, BOARD).move(3, "doing");

  assert.equal((await cards.show(3)).stage, "backlog");
  assert.equal((await shownNow(cards, 3)).stage, "doing");
  await cards.move(3, "doing");
  assert.equal(asked.moves, 0);
});

test("a reading of the board older than a few minutes is not used", () => {
  let now = 0;
  const seen = new SeenBoard(() => now);
  seen.read([
    {
      number: 1,
      title: "One",
      stage: "todo",
      column: "Ready",
      url: "",
      labels: [],
      closed: false,
      waitsFor: [],
    },
  ]);
  assert.equal(seen.card(1)?.title, "One");
  now = 7 * 60_000;
  assert.equal(seen.card(1), undefined);
});
