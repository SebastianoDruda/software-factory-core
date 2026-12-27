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
