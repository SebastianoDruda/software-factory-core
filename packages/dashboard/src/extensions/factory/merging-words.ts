// What a card being merged says, in a line. Apart from the component so it is
// checked on its own.

import type { TFunction } from "i18next";

import type { FactoryCard } from "../../api/schemas/factory.ts";

export function mergingWords(
  merging: NonNullable<FactoryCard["merging"]>,
  t: TFunction,
): string {
  const { phase, files, after, resolve } = merging;
  const group = groupWords(merging, t);
  if (group !== null) return group;
  if (merging.queued) return t("factory.merging.fixQueued");
  if (phase !== "waiting") {
    if (phase === "settling" && files)
      return t("factory.merging.settlingFiles", { count: files });
    return t(`factory.merging.${phase}`);
  }
  if (merging.download) return t("factory.merging.download");
  if (merging.behind) return t("factory.merging.behind");
  if (after === undefined)
    return t(
      resolve
        ? "factory.merging.waitingResolve"
        : "factory.merging.waitingMerge",
    );
  return t(
    resolve ? "factory.merging.resolvesAfter" : "factory.merging.mergesAfter",
    { card: after },
  );
}

// What a card says about the cards it is (or was) tested with.
function groupWords(
  merging: NonNullable<FactoryCard["merging"]>,
  t: TFunction,
): string | null {
  const { phase, redWith } = merging;
  const numbers = (cards: number[]) => cards.map((one) => `#${String(one)}`);
  if (redWith?.length && (phase === "waiting" || phase === "tests"))
    return t("factory.merging.redWith", { cards: numbers(redWith) });
  return phase === "tests" && merging.with?.length
    ? t("factory.merging.testsWith", { cards: numbers(merging.with) })
    : null;
}
