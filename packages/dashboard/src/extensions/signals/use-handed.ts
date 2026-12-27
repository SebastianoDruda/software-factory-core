// The tickets given to Bolt while this page is open: each stays where it was,
// saying Bolt has it, until it is taken back or the page is left.

import { useState } from "react";

import type { SignalRow, SignalsView } from "@/api/client";
import type { SortDone, SortGroup } from "@/api/schemas/signals";

import { justGone, withGone } from "./leaving";

export type Handed = {
  group: SortGroup;
  // As they were: handed off, they are no longer among the new ones.
  signals: SignalRow[];
  place: number;
};

export function useHanded(data: SignalsView): Handed[] {
  const { groups, done } = data.sorting;
  const [before, setBefore] = useState({
    groups,
    done,
    signals: data.signals,
  });
  const [handed, setHanded] = useState<Handed[]>([]);
  if (before.groups !== groups || before.done !== done) {
    setBefore({ groups, done, signals: data.signals });
    const cards = new Set(
      done.filter((one) => one.did === "card").map((one) => one.title),
    );
    const shown = withGone(
      before.groups,
      handed.map((one) => ({ group: one.group, at: one.place })),
    );
    const byId = new Map(before.signals.map((one) => [one.id, one]));
    const went = justGone(before, { groups, done })
      .filter((group) => cards.has(group.title))
      .map((group) => ({
        group,
        signals: group.signals.flatMap((id) => byId.get(id) ?? []),
        place: shown.indexOf(group),
      }));
    const back = new Set(groups.map((one) => one.id));
    const kept = handed.filter((one) => !back.has(one.group.id));
    if (went.length > 0 || kept.length !== handed.length)
      setHanded([...kept, ...went]);
  }
  return handed;
}

// The last card made of a ticket, as Done says it.
export const cardOf = (
  done: readonly SortDone[],
  group: SortGroup,
): SortDone | undefined =>
  done.findLast((one) => one.did === "card" && one.title === group.title);
