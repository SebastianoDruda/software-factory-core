// Who wrote the issues a ticket came from, and whether they are of the team:
// asked of where work is tracked, never read from an issue's text. Kept with
// the signal once known.

import type { KobbleStore } from "@software-factory/core";

import type { Cards } from "../../cards/cards.ts";
import { unknownAuthors } from "./rules.ts";
import type { SortGroup } from "./sorter-helpers.ts";

export const signalsOf = (store: KobbleStore | null, group: SortGroup) =>
  group.signals.flatMap((id) => store?.get("signals", id) ?? []);

// Why one could not be told; null: all of them are known now.
export async function whyUntold(
  on: { store: () => KobbleStore | null; cards: () => Cards },
  group: SortGroup,
): Promise<string | null> {
  const store = on.store();
  if (!store) return "There are no records";
  try {
    return await askAuthors(store, on.cards, group);
  } catch (error) {
    const why = error instanceof Error ? error.message : String(error);
    return `Its author cannot be asked about: ${why}`;
  }
}

async function askAuthors(
  store: KobbleStore,
  cards: () => Cards,
  group: SortGroup,
): Promise<string | null> {
  for (const signal of unknownAuthors(signalsOf(store, group))) {
    const { issue } = signal;
    if (!issue) continue;
    const connected = cards();
    const author =
      issue.author ?? (await connected.show(issue.number)).author ?? null;
    const team = author ? await connected.mayWrite?.(author) : null;
    if (!author || team === null || team === undefined)
      return `Who wrote #${String(issue.number)} cannot be told`;
    const now = store.get("signals", signal.id);
    if (now?.issue)
      store.put("signals", {
        ...now,
        issue: { ...now.issue, author, team },
      });
  }
  return null;
}
