import assert from "node:assert/strict";
import { test } from "node:test";

import type { KobbleStore } from "@software-factory/core";

import type { StuckView } from "../src/asking-view.ts";
import type { Cards } from "../src/cards/cards.ts";
import type { ReadyCheck } from "../src/cards/readiness.ts";
import type { Sorter } from "../src/extensions/signals/sorter.ts";
import { signalsView, stillHeld } from "../src/extensions/signals/views.ts";
import type { WorkPlug } from "../src/plugs/work.ts";
import { sieving, writes } from "./pretend-sieve.ts";
import { sorterOn } from "./sorter-fixture.ts";
import { acme } from "./sort-fixture.ts";

// A ticket whose card was held in Backlog for Kobble stays said so on the
// Signals page, also after the press's answer: it is saved with the ticket.

const BUG = JSON.stringify({
  things: [
    {
      title: "A command is refused",
      why: "Clear what to do.",
      signals: ["S-0002"],
      type: "bug",
      topic: "Basket",
      card: null,
      exploration: null,
    },
  ],
});

const kobbles = {
  kobble: {
    title: "A command is refused",
    what: "It refused.",
    expected: "It runs.",
    sent: null,
    unsent: "off" as const,
    project: ".",
  },
};

const cards = {
  create: () => Promise.resolve({ number: 90, url: "https://example.com/90" }),
  move: () => Promise.resolve(),
  comment: () => Promise.resolve(),
} as unknown as Cards;

async function handedOff(ready: ReadyCheck) {
  const { store, factory } = acme();
  const sorter = sorterOn(store, factory, sieving([writes(BUG)]).claude, {
    cards: () => [],
    ready,
  });
  await sorter.sort();
  const [thing] = sorter.view().groups;
  assert.ok(thing);
  await sorter.handOff(thing.id, () => cards);
  return { sorter, store };
}

// What the page is told of the card, with the board as given.
function told(
  { sorter, store }: { sorter: Sorter; store: KobbleStore },
  column: string | null,
  stuck: StuckView[] = [],
) {
  const work = {
    column: () => column,
    view: () => ({ stuck }),
  } as unknown as WorkPlug;
  const view = signalsView(
    store,
    { connected: false, address: null, last: null, next: null, problem: null },
    {
      personas: [],
      tests: [],
      column: () => column,
      started: () => false,
      stillHeld: (issue) => stillHeld(issue, work),
      sorting: sorter.view(),
      interviews: [],
    },
  );
  return view.sorting.done.at(-1)?.held;
}

const stuckOn = (finish: unknown) =>
  [{ number: 90, finish }] as unknown as StuckView[];

test("a held card is saved as held, and said so only while it waits", async () => {
  const on = await handedOff(() => Promise.resolve(kobbles));
  assert.equal(on.store.sorting().done.at(-1)?.held, true);
  // In Backlog, before and after the board lists it as stuck.
  assert.equal(told(on, null), true);
  const held = { result: "factory_problem", held: true };
  assert.equal(told(on, null, stuckOn(held)), true);
  // Let it try again: in To do, then perhaps stuck over something else.
  assert.equal(told(on, "To do"), undefined);
  assert.equal(told(on, null, stuckOn(null)), undefined);
});

test("an ordinary card is not held", async () => {
  const on = await handedOff(() => Promise.resolve(null));
  assert.equal(on.store.sorting().done.at(-1)?.held, undefined);
  assert.equal(told(on, null), undefined);
});
