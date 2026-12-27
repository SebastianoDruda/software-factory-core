// The card with where it is right now: what a button or a hand-off checks
// before it moves or rewrites a card.

import type { CardDetail, Cards } from "./cards.ts";

export async function shownNow(
  cards: Cards,
  number: number,
): Promise<CardDetail> {
  const card = await cards.show(number);
  const now = await cards.nowOf?.(number);
  return now ? { ...card, ...now } : card;
}
