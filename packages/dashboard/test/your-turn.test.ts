import assert from "node:assert/strict";
import { test } from "node:test";

import type { FactoryView } from "../src/api/schemas/factory.ts";
import { ENGLISH } from "../src/i18n/messages.ts";
import { linesOf, meansOf, turnsOf } from "../src/lib/your-turn.ts";

// Which cards are the owner's turn, in which order, and what is read out of a
// card's page for the window.

const card = (number: number, over: object = {}) => ({
  number,
  title: `Card ${String(number)}`,
  url: "",
  verdict: null,
  merging: null,
  proven: null,
  ...over,
});
const needs = (say: string, since: string) => ({
  verdict: { word: "needs you", say, since },
});
const view = (over: object) =>
  ({
    columns: [],
    waiting: [],
    halted: [],
    stuck: [],
    ...over,
  }) as unknown as FactoryView;
const halt = {
  why: "tests",
  job: "merge",
  server: null,
  tries: 0,
  minutes: 0,
  detail: "",
};

test("longest waiting first, each card once, none that works or is on its way", () => {
  const turns = turnsOf(
    view({
      columns: [
        {
          id: "review",
          cards: [
            card(1, needs("Slower than planned", "2026-01-03")),
            card(2, needs("Look", "2026-01-01")),
            card(3, { verdict: { word: "works", say: "" } }),
            card(4, { ...needs("Look", "2026-01-01"), merging: {} }),
            card(5, { ...needs("Look", "2026-01-01"), openRun: {} }),
          ],
        },
        { id: "done", cards: [card(6, needs("Look", "2026-01-01"))] },
      ],
      halted: [{ ...card(2), halt, since: "2026-01-02" }],
    }),
    ENGLISH,
  );
  assert.deepEqual(
    turns.map((one) => [one.number, one.headline]),
    [
      [2, "Not merged yet: the tests are still red after Bolt's fix."],
      [1, "Slower than planned"],
    ],
  );
});

test("a stop Mimic read says its own words; a long old sentence is no headline", () => {
  const turns = turnsOf(
    view({
      columns: [
        { id: "review", cards: [card(1, needs("Decide. ".repeat(20), "b"))] },
      ],
      halted: [
        {
          ...card(2),
          halt: { ...halt, told: { headline: "It won't go in", means: "" } },
          since: "a",
        },
      ],
    }),
    ENGLISH,
  );
  assert.deepEqual(
    turns.map((one) => one.headline),
    ["It won't go in", "Mimic wants you to look at it"],
  );
});

test("under a line stands its first paragraph, in whole sentences", () => {
  assert.equal(
    meansOf("It is empty.\n\nTried on two devices."),
    "It is empty.",
  );
  assert.equal(meansOf("![the page](a.png)\n\nIt is empty."), "It is empty.");
  assert.equal(meansOf("1. Open Safari\n2. Press it"), "");
  assert.equal(meansOf(`Short. ${"long ".repeat(60)}`), "Short.");
  assert.equal(meansOf("long ".repeat(60)), "");
});

test("what did not work comes first; before the page is read, from the board", () => {
  const line = (result: "works" | "failed", text: string) => ({
    result,
    text,
    body: "Why.",
  });
  assert.deepEqual(
    linesOf({ lines: [line("works", "a"), line("failed", "b")] }, null),
    [
      { result: "failed", lines: [{ text: "b", means: "Why." }] },
      { result: "works", lines: [{ text: "a", means: "" }] },
    ],
  );
  assert.deepEqual(
    linesOf(null, { total: 2, failed: [], partly: [], untried: ["c"] }),
    [{ result: "untried", lines: [{ text: "c", means: "" }] }],
  );
});
