// A ticket leaves: the Done line says what became of it.

import type { KobbleStore } from "@software-factory/core";

import type { SortGroup, Sorting } from "./sorter-helpers.ts";

// How many done things Done keeps, the last ones.
const DONE_KEPT = 30;

export type Done = Sorting["done"][number];
// What became of one handed off; `held` when it waits for Kobble.
export type Handed = Done & { held?: true };
// The exploration a ticket explored is added to, before the one Sieve found.
export type Into = { exploration: string };

export function finish(
  store: KobbleStore,
  group: SortGroup,
  did: Done["did"],
  to: string | null,
  // It went by itself: where what it breaks was agreed ("" when nowhere).
  auto?: string,
): Done {
  // A thing dismissed keeps when, to know it when it is heard again; it and
  // one that made a card are kept as they were, to come back.
  const done: Done = {
    did,
    id: to,
    title: group.title,
    ...(auto === undefined ? {} : { auto }),
    ...(did === "dismissed" || did === "card"
      ? { at: new Date().toISOString(), group }
      : {}),
  };
  const sorting = store.sorting();
  if (did === "card")
    done.place = sorting.groups.findIndex((one) => one.id === group.id);
  store.saveSorting({
    ...sorting,
    groups: sorting.groups.filter((one) => one.id !== group.id),
    done: [...sorting.done, done].slice(-DONE_KEPT),
  });
  // The ticket as it was is only kept, not told.
  const told = { ...done };
  delete told.group;
  delete told.place;
  return told;
}
