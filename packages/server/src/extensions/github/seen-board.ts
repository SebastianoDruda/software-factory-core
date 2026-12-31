// The board as it was last read, so one card can be read alone: its column
// and place come from here, its text and comments from GitHub. Reading a
// whole board of hundreds of cards takes about ten seconds, the card alone
// half a second. What Kobble itself changes is kept up to date here; an old
// reading is not used, and a card it lacks is asked about alone
// (card-alone.ts).

import type { Card } from "../../cards/cards.ts";

// The builder reads the board every few minutes: older than this, nobody is
// reading, and the board is read again.
const FRESH_MS = 6 * 60_000;

export class SeenBoard {
  private cards = new Map<number, Card>();
  private at = 0;
  private readonly now: () => number;

  constructor(now: () => number = Date.now) {
    this.now = now;
  }

  read(cards: Card[]): void {
    this.cards = new Map(cards.map((card) => [card.number, card]));
    this.at = this.now();
  }

  // Whether the board was read a few minutes ago.
  fresh(): boolean {
    return this.now() - this.at < FRESH_MS;
  }

  card(number: number): Card | undefined {
    return this.fresh() ? this.cards.get(number) : undefined;
  }

  put(card: Card): void {
    this.cards.set(card.number, card);
  }

  change(number: number, change: (card: Card) => Partial<Card>): void {
    const card = this.cards.get(number);
    if (card) this.cards.set(number, { ...card, ...change(card) });
  }

  labelled(number: number, add: string[], remove: string[] = []): void {
    this.change(number, (card) => ({
      labels: [
        ...card.labels.filter((one) => ![...add, ...remove].includes(one)),
        ...add,
      ],
    }));
  }

  // Looked up on the board again.
  forget(number: number): void {
    this.cards.delete(number);
  }
}
