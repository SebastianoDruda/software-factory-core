import assert from "node:assert/strict";
import { test } from "node:test";

import type { TFunction } from "i18next";

import {
  askBeforeMerge,
  doneSign,
  reviewSign,
  type TryWord,
} from "../src/extensions/factory/verdict-sign.ts";
import type { Proven } from "../src/lib/result-look.ts";

// What a card says about Try it's word, and when Merge asks first.

const t = ((key: string, values?: { count: number }) =>
  values ? `${key}:${String(values.count)}` : key) as unknown as TFunction;

const proven = (
  total: number,
  left: Partial<Omit<Proven, "total">> = {},
): Proven => ({ total, failed: [], partly: [], untried: [], ...left });
const open = proven(4, { failed: ["B"], untried: ["D"], partly: ["C"] });
const all = proven(3);
const none = proven(1, { untried: ["A"] });
const word = (one: TryWord["word"], say = ""): TryWord => ({ word: one, say });
const counts = [
  { result: "failed", words: "factory.review.count.failed:1" },
  { result: "partly", words: "factory.review.count.partly:1" },
  { result: "untried", words: "factory.review.count.untried:1" },
];

test("in Review the word leads, with what doesn't work counted by result", () => {
  assert.deepEqual(reviewSign(t, open, word("works")), {
    tone: "good",
    words: "factory.review.works",
    counts,
  });
  assert.deepEqual(reviewSign(t, all, word("works")), {
    tone: "good",
    words: "factory.review.works",
    counts: [],
  });
  assert.equal(reviewSign(t, none, word("works"))?.tone, "look");
  assert.equal(reviewSign(t, all, word("needs you"))?.tone, "look");
  assert.equal(reviewSign(t, open, word("broken"))?.tone, "broken");
  assert.deepEqual(reviewSign(t, open, word("broken"))?.counts, counts);
});

test("a note from before words says only what was tried; none says nothing", () => {
  assert.deepEqual(reviewSign(t, open, null), {
    tone: "look",
    words: null,
    counts,
  });
  assert.equal(reviewSign(t, all, null)?.words, "factory.review.allTried:3");
  assert.equal(reviewSign(t, null, null), null);
});

test("a merged card says only what was left open", () => {
  assert.deepEqual(doneSign(t, open, word("works")), {
    tone: "good",
    words: "factory.review.works",
    counts,
  });
  assert.equal(doneSign(t, open, word("needs you"))?.words, null);
  assert.equal(doneSign(t, all, word("works")), null);
});

test("Merge asks first only when it needs a person or is broken", () => {
  assert.equal(askBeforeMerge(t, open, word("works")), null);
  assert.equal(askBeforeMerge(t, open, null), null);
  assert.deepEqual(askBeforeMerge(t, open, word("needs you", "Decide.")), {
    title: "factory.proof.askNeedsYou",
    lines: ["Decide."],
  });
  assert.deepEqual(askBeforeMerge(t, open, word("broken"))?.lines, [
    "B",
    "C",
    "D",
  ]);
});
