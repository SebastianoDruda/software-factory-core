// The try-outs Signals asked for itself, so that switching off Sort and plan,
// or Claude's usage limit, takes back those and leaves the ones somebody asked
// for by hand. Stop on the line on top ends them all.

import type { TryOuts } from "./try-out.ts";

export class OwnTries {
  private readonly tries: Pick<TryOuts, "start" | "stop" | "stopAll">;
  private readonly asked = new Set<string>();

  constructor(tries: Pick<TryOuts, "start" | "stop" | "stopAll">) {
    this.tries = tries;
  }

  start(id: string): void {
    this.asked.add(id);
    this.tries.start(id);
  }

  // Asked for by hand, or stopped: no longer Signals' to take back.
  forget(id: string): void {
    this.asked.delete(id);
  }

  takeBack(): void {
    for (const id of this.asked) this.tries.stop(id);
    this.asked.clear();
  }

  stopAll(): void {
    this.tries.stopAll("The team pressed Stop");
    this.asked.clear();
  }
}
