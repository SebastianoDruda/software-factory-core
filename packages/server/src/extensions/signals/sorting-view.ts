// The parts of what the page is told that are only read off the records.

import type { KobbleStore } from "@software-factory/core";

import type { SortingView } from "./sorter.ts";
import type { Sorting } from "./sorter-helpers.ts";

// What was done, as the page is told; dismissed ones can be put back, and a
// card taken back.
export const doneView = (sorting: Sorting | null): SortingView["done"] =>
  (sorting?.done ?? []).map(({ group, place: _place, ...one }) => ({
    ...one,
    column: null,
    back: group !== undefined && one.did === "dismissed",
    takeBack: group !== undefined && one.did === "card" && !!one.at,
  }));

// The groups' icons and what was put away.
export const arranged = (
  store: KobbleStore | null,
  sorting: Sorting | null,
) => ({
  icons: sorting?.icons ?? {},
  putAway: (store?.all("signals") ?? []).flatMap((one) =>
    one.status === "dismissed" && one.putAway
      ? [{ id: one.id, text: one.text, why: one.putAway }]
      : [],
  ),
});
