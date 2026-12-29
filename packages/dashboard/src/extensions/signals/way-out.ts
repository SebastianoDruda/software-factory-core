// How a ticket leaves Signals, as its one button says it: a clear or easy one
// goes to Bolt, an open one is explored. A ticket from before Sieve said the
// way goes by its type: a bug goes to Bolt.

import type { SortGroup } from "@/api/schemas/signals";

export type Way = "clear" | "easy" | "open";

export const wayOf = (group: Pick<SortGroup, "way" | "type">): Way =>
  group.way ?? (group.type === "bug" ? "clear" : "open");

// What Sieve would do with it; a ticket to explore has none.
export const wouldOf = (
  group: Pick<SortGroup, "way" | "type" | "would">,
): string | undefined => (wayOf(group) === "open" ? undefined : group.would);

// Doodle has a plan for it, or a question before one: it waits for a person,
// at the top.
export const isPlanned = (group: Pick<SortGroup, "plan">): boolean =>
  group.plan !== undefined && group.plan.state !== "dropped";

// Its plan was dropped: it is an ordinary ticket, to be explored.
export const isDropped = (group: Pick<SortGroup, "plan">): boolean =>
  group.plan?.state === "dropped";
