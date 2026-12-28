import assert from "node:assert/strict";
import { test } from "node:test";

import type { Claude } from "@software-factory/core";

import type { Cards } from "../src/cards/cards.ts";
import { newExploration } from "../src/extensions/explorations/actions.ts";
import { ExplorationTalks } from "../src/extensions/explorations/talks.ts";
import { explorationsFactory } from "./explorations-factory.ts";

// Doodle knows what is already on the board: its `team_cards` tool, and the
// card Sieve found, told in Doodle's first turn.

const card = (number: number, stage: string, title: string) => ({
  number,
  title,
  stage,
  column: "",
  url: "",
  closed: stage === "done",
});

const BOARD = [
  card(1, "doing", "Checks run once"),
  card(2, "done", "An old fix"),
  card(3, "backlog", "The exploration's own"),
];

async function inTalks(
  run: (on: {
    talks: ExplorationTalks;
    prompts: string[];
    id: string;
  }) => Promise<void>,
  foundCard?: number,
) {
  const factory = await explorationsFactory();
  const prompts: string[] = [];
  const claude: Claude = {
    run: (options) => {
      prompts.push(options.prompt);
      return Promise.resolve({ ok: true, text: "Done." });
    },
  };
  const cards = {
    list: () => Promise.resolve(BOARD),
    show: (number: number) =>
      Promise.resolve({
        ...card(number, "doing", "Checks run once"),
        body: "The plan.",
        agreed: true,
        comments: [{ author: "sam", body: "Only for main.", at: "" }],
      }),
  } as unknown as Cards;
  const talks = new ExplorationTalks({
    claude,
    project: factory.project,
    root: factory.root,
    store: () => factory.store,
    worlds: {
      situationsOf: () => ({
        kind: "world",
        names: [],
        blank: false,
        current: null,
        reads: false,
      }),
    } as never,
    cards: () => cards,
    onChange: () => undefined,
  });
  const { id } = newExploration(
    factory.store,
    {
      title: "Checks run twice",
      issue: 3,
      ...(foundCard ? { foundCard } : {}),
    },
    null,
  );
  try {
    await run({ talks, prompts, id });
  } finally {
    await factory.close();
  }
}

test("team_cards lists the open and the done cards, without the exploration's own", async () => {
  await inTalks(async ({ talks, id }) => {
    const listed = await talks.tools(id).teamCards();
    assert.match(listed, /#1 \(In progress\) Checks run once/);
    assert.match(listed, /Done lately:\n#2 An old fix/);
    assert.doesNotMatch(listed, /#3/);
  });
});

test("team_cards reads one card in full, and says when it is the exploration's own", async () => {
  await inTalks(async ({ talks, id }) => {
    const other = await talks.tools(id).teamCards(1);
    assert.match(other, /Has an agreed plan/);
    assert.match(other, /The plan\.[\s\S]*Only for main\./);
    assert.doesNotMatch(other, /own card/);
    assert.match(await talks.tools(id).teamCards(3), /own card/);
  });
});

test("the card Sieve found is told in Doodle's first turn only", async () => {
  await inTalks(async ({ talks, prompts, id }) => {
    await talks.begin(id);
    await talks.say(id, "Go on.");
    assert.match(prompts[0] ?? "", /found a card about the same: #1\./);
    assert.doesNotMatch(prompts[1] ?? "", /found a card/);
  }, 1);
  await inTalks(async ({ talks, prompts, id }) => {
    await talks.begin(id);
    assert.doesNotMatch(prompts[0] ?? "", /found a card/);
  });
});
