// The tickets given to Bolt or explored with Doodle while this page is open:
// each stays where it was, saying who has it, until it is taken back, the
// exploration is over or the page is left.

import { useState } from "react";

import type { SignalRow, SignalsView } from "@/api/client";
import type { ExplorationRow } from "@/api/schemas/explorations";
import type { SortDone, SortGroup } from "@/api/schemas/signals";

import { useExplorations } from "@/api/use-explorations";

import { justGone, withGone } from "./leaving";

export type Handed = {
  group: SortGroup;
  // As they were: handed off, they are no longer among the new ones.
  signals: SignalRow[];
  place: number;
  // The exploration it became, when it did not go to Bolt.
  exploration?: string;
};

// The tickets that became an exploration just now, with its id.
function explored(
  before: { groups: SortGroup[]; done: SortDone[] },
  now: { groups: SortGroup[]; done: SortDone[] },
): Map<string, string> {
  const old = new Set(before.done.map((one) => one.id));
  const there = new Set(now.groups.map((one) => one.id));
  const made = now.done.filter(
    (one) => one.did === "exploration" && one.id !== null && !old.has(one.id),
  );
  return new Map(
    before.groups.flatMap((group) => {
      const id = made.find((one) => one.title === group.title)?.id;
      return id && !there.has(group.id) ? [[group.id, id] as const] : [];
    }),
  );
}

// How far each ticket's exploration is; not one that is over.
export function useExploring(
  handed: readonly Handed[],
): Map<string, ExplorationRow> {
  const some = handed.some((one) => one.exploration);
  const { data } = useExplorations(some);
  return new Map(
    handed.flatMap(({ group, exploration }) => {
      const row = data?.exploring.find((one) => one.id === exploration);
      return row ? [[group.id, row] as const] : [];
    }),
  );
}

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
    const planning = explored(before, { groups, done });
    const gone = justGone(before, { groups, done }).filter((group) =>
      cards.has(group.title),
    );
    const went = before.groups
      .filter((group) => gone.includes(group) || planning.has(group.id))
      .map((group) => ({
        group,
        exploration: planning.get(group.id),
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
