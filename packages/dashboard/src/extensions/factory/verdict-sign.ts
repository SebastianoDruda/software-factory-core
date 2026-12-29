// What a card says about Try it's word: the words, their tint, how many lines
// don't work by their result, and what Merge asks first. Kept apart from the
// components so it is checked on its own.

import type { TFunction } from "i18next";

import type { FactoryCard } from "../../api/schemas/factory.ts";

export type Proven = NonNullable<FactoryCard["proven"]>;
export type TryWord = NonNullable<FactoryCard["verdict"]>;

// The results that are not "works", in the order a card shows them.
export const LEFT_OPEN = ["failed", "partly", "untried"] as const;
export type LeftOpen = (typeof LEFT_OPEN)[number];
// Every result, in that order.
export const SHOWN_ORDER = [...LEFT_OPEN, "works"] as const;

export type Sign = {
  tone: "good" | "look" | "broken";
  // Mimic's word; null when there is none and the counts say it all.
  words: string | null;
  counts: { result: LeftOpen; words: string }[];
};

// The lines that don't work, the failed ones first.
export const openLines = (proven: Proven | null) =>
  LEFT_OPEN.flatMap((result) =>
    (proven?.[result] ?? []).map((text) => ({ result, text })),
  );

// Whether something on the page works: without it, a card that works waits for
// a person all the same.
const seen = (proven: Proven | null) =>
  proven !== null && openLines(proven).length < proven.total;

const countsOf = (t: TFunction, proven: Proven | null): Sign["counts"] =>
  LEFT_OPEN.flatMap((result) => {
    const count = proven?.[result].length ?? 0;
    return count > 0
      ? [{ result, words: t(`factory.review.count.${result}`, { count }) }]
      : [];
  });

// The sign of a card in Review; null when there is nothing to say.
export function reviewSign(
  t: TFunction,
  proven: Proven | null,
  verdict: TryWord | null,
): Sign | null {
  const counts = countsOf(t, proven);
  if (verdict?.word === "broken")
    return { tone: "broken", words: t("factory.review.brokenShort"), counts };
  if (verdict?.word === "needs you")
    return { tone: "look", words: t("factory.review.needsYou"), counts };
  if (verdict?.word === "works")
    return {
      tone: seen(proven) ? "good" : "look",
      words: t("factory.review.works"),
      counts,
    };
  if (!proven) return null;
  return counts.length > 0
    ? { tone: "look", words: null, counts }
    : {
        tone: "good",
        words: t("factory.review.allTried", { count: proven.total }),
        counts,
      };
}

// The sign of a merged card: only when something was left open.
export function doneSign(
  t: TFunction,
  proven: Proven | null,
  verdict: TryWord | null,
): Sign | null {
  const counts = countsOf(t, proven);
  if (counts.length === 0) return null;
  return {
    tone: "good",
    words: verdict?.word === "works" ? t("factory.review.works") : null,
    counts,
  };
}

export type Ask = { title: string; lines: string[] };

// What Merge asks first: only for a card that needs a person or is broken.
export function askBeforeMerge(
  t: TFunction,
  proven: Proven | null,
  verdict: TryWord | null,
): Ask | null {
  const open = openLines(proven).map((line) => line.text);
  if (verdict?.word === "broken")
    return { title: t("factory.proof.askBroken"), lines: open };
  if (verdict?.word === "needs you")
    return {
      title: t("factory.proof.askNeedsYou"),
      lines: verdict.say ? [verdict.say] : open,
    };
  return null;
}
