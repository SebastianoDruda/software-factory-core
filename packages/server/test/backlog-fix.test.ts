import assert from "node:assert/strict";
import { test } from "node:test";

import type { Cards } from "../src/cards/cards.ts";
import { handedOffCard } from "../src/extensions/explorations/hand-off-cards.ts";
import {
  exploreSignal,
  fixSignal,
  fixSignals,
} from "../src/extensions/signals/actions.ts";
import { store } from "./backlog-board.ts";
import { plugsOf } from "./plugs.ts";

// Fix (and Sprocket, which is Fix) on a signal that is a Backlog issue
// already: the issue moves itself, and no second card is made.

function records(...issues: [string, number | null, "bug" | "idea"][]) {
  const kept = store();
  for (const [id, number, type] of issues)
    kept.put("signals", {
      id,
      type,
      source: number ? "backlog" : "note",
      sourceId: number ? `#${String(number)}` : null,
      customer: null,
      persona: null,
      at: "2026-12-10T09:00:00.000Z",
      text: `What ${id} says`,
      status: "new",
      to: null,
      already: null,
      ...(number
        ? {
            issue: {
              number,
              title: `Issue ${String(number)}`,
              url: `https://example.com/issues/${String(number)}`,
            },
          }
        : {}),
    });
  return kept;
}

// A board that writes down what was done to it, in order.
function board() {
  const done: string[] = [];
  const note = (line: string) => {
    done.push(line);
    return Promise.resolve();
  };
  const at = (number: number) => `#${String(number)}`;
  const cards = {
    create: (title: string) => {
      done.push(`made ${title}`);
      return Promise.resolve({ number: 99, url: "" });
    },
    show: (number: number) => Promise.resolve({ number, stage: "backlog" }),
    list: () => Promise.resolve([]),
    bring: (number: number) => Promise.resolve({ number, url: "" }),
    writePlan: (number: number) => note(`${at(number)} planned`),
    move: (number: number, stage: string) => note(`${at(number)} to ${stage}`),
    comment: (number: number) => note(`${at(number)} comment`),
    close: (number: number) => note(`${at(number)} closed`),
    setType: (number: number, type: string) => note(`${at(number)} is ${type}`),
    markStuck: (number: number) => note(`${at(number)} stuck`),
    removeLabels: () => Promise.resolve(),
  } as unknown as Cards;
  return { cards: () => cards, done };
}

test("Fix moves a Backlog signal's issue to To do, labelled a bug first, and makes no card", async () => {
  const kept = records(["S-0001", 50, "bug"]);
  const { cards, done } = board();
  const signal = await fixSignal(kept, "S-0001", cards);
  assert.equal(signal.to, "#50");
  assert.equal(signal.status, "fixed");
  assert.deepEqual(done, ["#50 is bug", "#50 to todo"]);
});

test("Fix on a group moves the oldest issue and closes the other one into it", async () => {
  const kept = records(
    ["S-0001", 51, "idea"],
    ["S-0002", 50, "bug"],
    ["S-0003", null, "bug"],
  );
  const { cards, done } = board();
  const signals = await fixSignals(kept, ["S-0001", "S-0002", "S-0003"], cards);
  assert.deepEqual(
    signals.map((one) => one.to),
    ["#50", "#50", "#50"],
  );
  assert.deepEqual(done, [
    "#50 to todo",
    "#50 comment",
    "#51 comment",
    "#51 closed",
  ]);
});

test("an issue only Kobble can fix stays in Backlog, and no card is made", async () => {
  const kept = records(["S-0001", 50, "idea"]);
  const { cards, done } = board();
  await fixSignals(kept, ["S-0001"], cards, {
    ready: () => Promise.resolve({ question: "Which colour?" }),
  });
  assert.deepEqual(done, ["#50 comment", "#50 stuck", "#50 to backlog"]);
});

test("an exploration of a Backlog signal keeps its issue, and its hand-off fills that issue in", async () => {
  const kept = records(["S-0001", 50, "idea"]);
  const { exploration } = exploreSignal(kept, "S-0001", plugsOf(kept).ideas);
  assert.equal(exploration.issue, 50);
  const { cards, done } = board();
  const { card } = await handedOffCard(kept, cards(), exploration, "The plan");
  assert.equal(card.number, 50);
  assert.deepEqual(
    done.filter((line) => line.startsWith("made")),
    [],
  );
});
