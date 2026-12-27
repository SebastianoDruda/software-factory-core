// The cards just put on the board (a hand-off's): a reading of the board
// under way may have listed it before they were there, so they stay until
// one that began later has listed it.

import type { Card } from "../../../cards/cards.ts";

export class JustPlaced {
  private readings = 0;
  private readonly cards = new Map<number, { card: Card; after: number }>();

  // A reading begins: its number.
  begin(): number {
    return ++this.readings;
  }

  add(cards: Card[]): void {
    for (const card of cards)
      this.cards.set(card.number, { card, after: this.readings });
  }

  // What that reading listed, with the cards placed since it began.
  with(listed: Card[], reading: number): Card[] {
    const has = new Set(listed.map((card) => card.number));
    const missing: Card[] = [];
    for (const [number, { card, after }] of this.cards)
      if (reading > after) this.cards.delete(number);
      else if (!has.has(number)) missing.push(card);
    return [...listed, ...missing];
  }
}
