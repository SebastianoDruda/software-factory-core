import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import type { KobbleStore, TryOut } from "@software-factory/core";

import type { Cards } from "../src/cards/cards.ts";
import { takeBack } from "../src/extensions/signals/ready.ts";
import { tryOutShots } from "@software-factory/core";
import { sieving, writes } from "./pretend-sieve.ts";
import { acme, SAID } from "./sort-fixture.ts";
import { sorterOn } from "./sorter-fixture.ts";

// What Sieve's run and the hand-off do with a try-out: a run tries nothing
// out by itself, and the card uses a result.

const SEEN: TryOut = {
  state: "seen",
  at: "2026-12-16T10:00:00.000Z",
  steps: ["Add gloves", "Reload the page"],
  happened: "The basket is empty again.",
  expected: "The gloves are still there.",
  tried: [],
  needs: "",
  why: "",
  pictures: ["after.png"],
  others: [],
};

function sorterOf(store: KobbleStore, factory: string) {
  const { claude } = sieving([writes(SAID)]);
  const sorter = sorterOn(store, factory, claude, { cards: () => [] });
  return { sorter };
}

test("a run tries nothing out by itself", async () => {
  const { store, factory } = acme();
  const { sorter } = sorterOf(store, factory);
  await sorter.sort();
  assert.deepEqual(
    sorter.view().groups.map((one) => [one.id, one.type, one.tryOut]),
    [
      ["G-1", "bug", null],
      ["G-2", "wish", null],
    ],
  );
});

test("Hand off on a seen bug: the card has the steps, what happened and the picture, and no cause", async () => {
  const { store, factory } = acme();
  const { sorter } = sorterOf(store, factory);
  await sorter.sort();
  const sorting = store.sorting();
  store.saveSorting({
    ...sorting,
    groups: sorting.groups.map((one) =>
      one.id === "G-1" ? { ...one, tryOut: SEEN } : one,
    ),
  });
  writeFileSync(join(tryOutShots(store.root, "G-1"), "after.png"), "picture");
  const made: { title: string; body: string }[] = [];
  const cards = (): Cards =>
    ({
      create: (title: string, body: string) => {
        made.push({ title, body });
        return Promise.resolve({ number: 77 });
      },
    }) as unknown as Cards;
  await sorter.handOff("G-1", cards);
  const [card] = made;
  assert.ok(card);
  assert.match(card.body, /What Sieve saw when it tried it out/);
  assert.match(card.body, /1\. Add gloves\n2\. Reload the page/);
  assert.match(card.body, /What happened: The basket is empty again\./);
  assert.doesNotMatch(card.body, /Likely cause/);
  const link = /!\[after\.png\]\(([^)]+)\)/.exec(card.body);
  assert.ok(link);
  // The picture is kept where the team's git keeps it, for the card's page.
  const path = link[1] ?? "";
  assert.match(path, /kobble\/tryouts\/G-1-\d{4}-\d{2}-\d{2}\/after\.png$/);
  assert.equal(readFileSync(join(factory, path), "utf8"), "picture");
});

test("an untried bug goes to Bolt saying so, and the card can be taken back to where the ticket stood", async () => {
  const { store, factory } = acme();
  const { sorter } = sorterOf(store, factory);
  await sorter.sort();
  const sorted = store.sorting();
  store.saveSorting({
    ...sorted,
    groups: sorted.groups.map((one) => ({ ...one, agreed: "docs/basket.md" })),
  });
  const made: string[] = [];
  const moved: [number, string][] = [];
  let stage = "todo";
  const cards = (): Cards =>
    ({
      create: (_title: string, body: string) => {
        made.push(body);
        return Promise.resolve({ number: 77 });
      },
      show: () => Promise.resolve({ stage }),
      move: (number: number, to: string) => {
        moved.push([number, to]);
        return Promise.resolve();
      },
    }) as unknown as Cards;
  await sorter.handOff("G-1", cards);
  assert.match(made[0] ?? "", /Nobody has seen this one happen yet/);
  assert.match(made[0] ?? "", /was agreed in: docs\/basket\.md/);
  const done = sorter.view().done.at(-1);
  assert.ok(done?.takeBack);
  stage = "doing";
  await assert.rejects(
    takeBack(done.at ?? "", { store, cards }),
    /worked on already/,
  );
  stage = "todo";
  await takeBack(done.at ?? "", { store, cards });
  assert.deepEqual(moved, [[77, "backlog"]]);
  const [first, second] = store.sorting().groups;
  // Back first, as it stood, now with its card as its ticket.
  assert.ok(first);
  assert.deepEqual(
    [first.id, first.ticket?.number, second?.id],
    ["G-1", 77, "G-2"],
  );
  assert.ok(
    first.signals.every((id) => store.get("signals", id)?.status === "new"),
  );
  assert.equal(sorter.view().done.length, 0);
});
