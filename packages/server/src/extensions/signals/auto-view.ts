// What happens by itself, as the page is told: the switches, what is being done
// now and on which ticket, when Sieve starts and until when the AI's limit
// holds everything.

import type { Claude, KobbleStore } from "@software-factory/core";

import type { Cards } from "../../cards/cards.ts";
import { planKind } from "./rules.ts";
import type { Switches, SwitchSettings } from "./settings.ts";
import type { Sorter } from "./sorter.ts";
import type { SortGroup } from "./sorter-helpers.ts";
import type { TryOuts } from "./try-out.ts";

export type AutoView = Switches & {
  // What is being done now, and on which ticket.
  now: {
    // "waiting": nothing is at work; bugs wait their turn to be tried out.
    doing: "sorting" | "trying" | "waiting" | "planning" | "sending";
    title: string | null;
    kind: "wish" | "bug" | null;
    // How many bugs wait, only with "waiting".
    waiting?: number;
  } | null;
  // When Sieve starts by itself; none when nothing waits for it.
  startsAt: string | null;
  // Claude's usage limit: everything goes on after this.
  pausedUntil: string | null;
  // The ticket Doodle plans now.
  planning: string | null;
};

export type AutoOptions = {
  claude: Claude;
  project: string;
  factory: string;
  store: () => KobbleStore | null;
  cards: () => Cards;
  sorter: () => Pick<
    Sorter,
    "state" | "sort" | "stop" | "stopped" | "handOff" | "failed" | "forget"
  >;
  tries: Pick<TryOuts, "start" | "stop" | "stopAll">;
  setting: SwitchSettings;
  changed: () => void;
  now?: () => number;
};

export const isoAt = (at: number | null): string | null =>
  at === null ? null : new Date(at).toISOString();

export const trying = (group: SortGroup): boolean =>
  group.tryOut?.state === "running" || group.tryOut?.state === "waiting";

export function doingNow(
  view: { sorting: boolean; groups: readonly SortGroup[] },
  at: { sending: string | null; planning: string | null },
): AutoView["now"] {
  const of = (
    doing: "trying" | "planning" | "sending",
    group: SortGroup | undefined,
  ): AutoView["now"] =>
    group ? { doing, title: group.title, kind: planKind(group) } : null;
  const find = (id: string | null) => view.groups.find((one) => one.id === id);
  if (view.sorting) return { doing: "sorting", title: null, kind: null };
  const waiting = view.groups.filter(
    (one) => one.tryOut?.state === "waiting",
  ).length;
  return (
    of("sending", find(at.sending)) ??
    of("planning", find(at.planning)) ??
    of(
      "trying",
      view.groups.find((one) => one.tryOut?.state === "running"),
    ) ??
    (waiting ? { doing: "waiting", title: null, kind: null, waiting } : null)
  );
}
