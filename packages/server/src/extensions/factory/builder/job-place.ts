// Where one job works on its card: the card's folder and its name (jobs.ts).

import { cardCopyName } from "./card-folders.ts";
import type { Place } from "./stopping.ts";
import type { BuildCopy } from "./turn.ts";

export function placeOf(
  copies: { build: (number: number) => Promise<BuildCopy> },
  number: number,
): Place {
  return {
    build: keptOnceFound(() => copies.build(number)),
    name: cardCopyName(number),
  };
}

// The card's folder, looked up once for the whole job: a look-up asks the
// code host for main's name, so what an agent finished is noted as finished
// even when GitHub refuses just then. A failed look-up is asked again.
export function keptOnceFound<T>(look: () => Promise<T>): () => Promise<T> {
  let found: Promise<T> | null = null;
  return () =>
    (found ??= look().catch((error: unknown) => {
      found = null;
      throw error;
    }));
}
