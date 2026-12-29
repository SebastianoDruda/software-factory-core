// What a stopped merge's message adds when main has moved into the card's way
// too: the same button settles that.

import type { TFunction } from "i18next";

import type { FactoryCard } from "../../api/schemas/factory.ts";

export const clashAlso = (
  t: TFunction,
  card: FactoryCard | null,
  resolve: boolean,
): string | null => {
  if (!card?.conflict) return null;
  return t(`factory.halt.clashToo.${resolve ? "resolve" : "merge"}`);
};
