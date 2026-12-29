// What the page is told of Sieve's work, and the parts of it that are only read
// off the records.

import type { KobbleStore } from "@software-factory/core";

import type { AutoView } from "./auto-view.ts";
import type { Wait } from "./rules.ts";
import type { Progress } from "./sieve-round.ts";
import type { SortGroup, Sorting } from "./sorter-helpers.ts";
import type { Doing } from "./working.ts";

type Done = Sorting["done"][number];

export type SortingView = {
  // Sieve is going through them now.
  sorting: boolean;
  // When it last went through them; none before the first time.
  at: string | null;
  // A clear bug is ready to go to Bolt; one whose hand-off did not work says
  // why.
  groups: (SortGroup & { ready?: true; failed?: string; waits?: Wait })[];
  // The things being handed off or dismissed now (working.ts).
  working: { id: string; did: Doing }[];
  // What became of each; a card's column on the board now, when known.
  done: (Omit<Done, "group" | "place"> & {
    column: string | null;
    // A dismissed one can be put back.
    back: boolean;
    // A card Bolt has not started yet can be taken back.
    takeBack: boolean;
  })[];
  // The new signals Sieve has not gone through yet.
  unsorted: string[];
  problem: string | null;
  // While it goes through them: what it does now, and how far it is.
  doing: string | null;
  progress: Progress | null;
  // The texts it still has to take signals out of.
  texts: number;
  // Where each signal of the last round went.
  last: NonNullable<Sorting["last"]>;
  // Each group's icon.
  icons: Record<string, string>;
  // The signals put away, with why.
  putAway: { id: string; text: string; why: string }[];
  // What happens by itself (auto.ts).
  auto: AutoView;
  // What Doodle learnt from plans dropped and tickets dismissed (learn.ts).
  learned: NonNullable<Sorting["learned"]>;
};

// What was done, as the page is told; dismissed ones can be put back, and a
// card taken back.
export const doneView = (sorting: Sorting | null): SortingView["done"] =>
  (sorting?.done ?? []).map(({ group, place: _place, ...one }) => ({
    ...one,
    column: null,
    back: group !== undefined && one.did === "dismissed",
    takeBack: group !== undefined && one.did === "card" && !!one.at,
  }));

const NOT_BY_ITSELF: AutoView = {
  sortAndPlan: false,
  fixBugs: false,
  now: null,
  startsAt: null,
  pausedUntil: null,
  planning: null,
};

// With what happens by itself, and on each ticket why it does not go.
export const withWaits = (
  state: Omit<SortingView, "auto">,
  by: {
    auto?: () => AutoView;
    waits?: (group: SortGroup) => Wait | null;
  },
): SortingView => ({
  ...state,
  groups: state.groups.map((one) => {
    const why = by.waits?.(one);
    return why ? { ...one, waits: why } : one;
  }),
  auto: by.auto?.() ?? NOT_BY_ITSELF,
});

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
