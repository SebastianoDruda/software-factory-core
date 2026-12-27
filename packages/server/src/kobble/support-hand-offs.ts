// What Sprocket handed to Bolt and is still on its way, or was: each shows
// as a card under its answer that changes in place (support-shown.ts). They
// live as long as the conversation does.

import type { HandOffState } from "@software-factory/core";

import { Refused } from "../refused.ts";

// Does the hand-off and says what it made.
export type HandingOver = () => Promise<HandOffState>;

export class SupportHandOffs {
  private readonly all = new Map<
    string,
    { state: HandOffState; run: HandingOver }
  >();
  private readonly onChange: () => void;
  private made = 0;

  constructor(onChange: () => void) {
    this.onChange = onChange;
  }

  // Begins it and answers at once with what its card is known by.
  start(run: HandingOver): string {
    this.made++;
    const id = `h${String(this.made)}`;
    this.go(id, run);
    return id;
  }

  // Try again, on one that failed.
  again(id: string): void {
    const one = this.all.get(id);
    if (one?.state.state !== "failed")
      throw new Refused("There is nothing to try again.");
    this.go(id, one.run);
  }

  view(): Record<string, HandOffState> {
    return Object.fromEntries(
      [...this.all].map(([id, one]) => [id, one.state]),
    );
  }

  clear(): void {
    this.all.clear();
  }

  private go(id: string, run: HandingOver): void {
    const keep = (state: HandOffState) => {
      this.all.set(id, { state, run });
      this.onChange();
    };
    keep({ state: "sending" });
    void run().then(keep, (error: unknown) => {
      const why = error instanceof Error ? error.message : String(error);
      keep({ state: "failed", why });
    });
  }
}
