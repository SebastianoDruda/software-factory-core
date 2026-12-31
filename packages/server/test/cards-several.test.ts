import assert from "node:assert/strict";
import { test } from "node:test";

import type { Cli } from "../src/github-cli.ts";
import { card, cardsProject } from "./cards-project.ts";
import { pretendGitHub } from "./pretend-github.ts";

// `card show` with several numbers, in a command started fresh: what it
// prints, and what it asks GitHub for.

// A project's cards behind a count of what one command asks GitHub.
function threeCards() {
  const github = pretendGitHub();
  for (const [number, title] of [
    [4, "Totals per month"],
    [5, "A dark page"],
  ] as const)
    github.issues.set(number, { title, body: "Words.", column: "Ready" });
  const asked: string[] = [];
  const cli: Cli = {
    ...github.cli,
    run: (args) => {
      asked.push(args.join(" "));
      return github.cli.run(args);
    },
  };
  return { github, cli, asked };
}

test("several cards are shown in one command, in the order given, without reading the board", async () => {
  const { cli, asked } = threeCards();
  const folder = cardsProject();
  const one = await card(folder, cli, "show", "3");
  assert.equal(asked.length, 3, "one card costs three questions");
  asked.length = 0;

  const several = await card(folder, cli, "show", "5", "#3", "4");

  assert.equal(several.code, 0);
  const parts = several.said.split("\n\n———\n\n");
  assert.deepEqual(
    parts.map((part) => part.split("  ").slice(0, 3).join("  ")),
    [
      "#5  Ready  A dark page",
      "#3  Backlog  Invoices in euros",
      "#4  Ready  Totals per month",
    ],
  );
  assert.equal(parts[1], one.said, "each card reads as it does alone");
  assert.equal(asked.length, 9);
  assert.ok(!asked.some((words) => words.includes("items(first")));
});

test("a card that can't be read says why in its place, and the others are shown", async () => {
  const { cli } = threeCards();
  const folder = cardsProject();

  const shown = await card(folder, cli, "show", "3", "77", "4");

  assert.equal(shown.code, 1);
  const parts = shown.said.split("\n\n———\n\n");
  assert.equal(parts.length, 3);
  assert.equal(
    parts[1],
    "#77: could not be read: There is no card #77 on the board.",
  );
  assert.match(parts[2] ?? "", /^#4 {2}Ready {2}Totals per month/);
});

test("more than 30 cards are refused before any is read", async () => {
  const { cli, asked } = threeCards();
  const numbers = Array.from({ length: 31 }, (_, at) => String(at + 1));

  const shown = await card(cardsProject(), cli, "show", ...numbers);

  assert.equal(shown.code, 1);
  assert.equal(shown.said, "At most 30 cards at a time: show them in parts.");
  assert.equal(asked.length, 0);
});

test("cards taken off the board share one reading of it and show as not on the board", async () => {
  const { github, cli, asked } = threeCards();
  github.removed.add(4).add(5);

  const shown = await card(cardsProject(), cli, "show", "4", "5");

  assert.equal(shown.code, 0);
  assert.match(shown.said, /#4 {2}not on the board {2}Totals per month/);
  assert.match(shown.said, /#5 {2}not on the board {2}A dark page/);
  const reads = asked.filter((words) => words.includes("items(first"));
  assert.equal(reads.length, 1);
});
