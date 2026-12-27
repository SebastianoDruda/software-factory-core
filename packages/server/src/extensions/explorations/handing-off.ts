// The hand-offs under way, and what each made, as the card in the chat shows
// it: kept on the exploration (`handOff`), so it is there also after
// Doodle's turn and after the page is opened again. One exploration is
// handed off once at a time.

import type {
  Exploration,
  HandOffState,
  KobbleStore,
} from "@software-factory/core";

import { Refused } from "../../refused.ts";

export class HandOffs {
  private readonly now = new Set<string>();
  private readonly onChange: () => void;

  constructor(onChange: () => void) {
    this.onChange = onChange;
  }

  has(exploration: string): boolean {
    return this.now.has(exploration);
  }

  any(): boolean {
    return this.now.size > 0;
  }

  // For what cannot be done while the plan is on its way (Drop).
  refuseWhileSending(exploration: string): void {
    if (this.now.has(exploration))
      throw new Refused("It is being handed off: wait until that is done.");
  }

  // Runs one hand-off; refused while one is under way.
  async run<T>(exploration: string, work: () => Promise<T>): Promise<T> {
    if (this.now.has(exploration))
      throw new Refused("It is being handed off already.");
    this.now.add(exploration);
    this.onChange();
    try {
      return await work();
    } finally {
      this.now.delete(exploration);
      this.onChange();
    }
  }
}

// Runs a hand-off and keeps how it goes on the exploration: on its way
// while it runs, then what it made or why it failed.
export async function recorded<T>(
  on: {
    store: () => KobbleStore;
    id: string;
    split: boolean;
    changed: () => void;
  },
  work: () => Promise<T>,
  outcome: (made: T) => Promise<HandOffState>,
): Promise<T> {
  const { store, id, split, changed } = on;
  // One done with already keeps what its own hand-off said.
  const open = store().get("explorations", id)?.status === "exploring";
  const keep = (handOff: HandOffState) => {
    const now = store().get("explorations", id);
    if (!open || !now) return;
    const asked = split ? { split } : {};
    store().put("explorations", {
      ...now,
      handOff: { ...handOff, ...asked },
    });
    changed();
  };
  keep({ state: "sending" });
  try {
    const made = await work();
    keep(await outcome(made));
    return made;
  } catch (error) {
    const why = error instanceof Error ? error.message : String(error);
    keep({ state: "failed", why });
    throw error;
  }
}

// Said when the factory stopped while it was handing off.
const INTERRUPTED = "Kobble was restarted before it was done.";

// The exploration as the page reads it: its hand-off with the card known so
// far while it runs, and, when nothing runs it any more, how it ended.
export function withHandOff(
  exploration: Exploration,
  running: boolean,
): Exploration {
  const { handOff, partCards, work, status } = exploration;
  if (!handOff || status === "dropped") return exploration;
  if (running) {
    const card = partCards?.[0];
    return handOff.state === "sending" && card
      ? { ...exploration, handOff: { ...handOff, card } }
      : exploration;
  }
  if (handOff.state !== "sending") return exploration;
  const ended: HandOffState =
    status === "handed-off"
      ? { state: "done", ...(work ? { card: work } : {}) }
      : { ...handOff, state: "failed", why: INTERRUPTED };
  return { ...exploration, handOff: ended };
}
