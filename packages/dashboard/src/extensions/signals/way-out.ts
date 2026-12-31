// How a ticket leaves Signals, as its one button says it: a clear or easy one
// goes to Bolt, an open one is explored. A ticket from before Sieve said the
// way goes by its type: a bug goes to Bolt.

import type { SortGroup } from "@/api/schemas/signals";

type WayOut = "clear" | "easy" | "open";

export const wayOf = (group: Pick<SortGroup, "way" | "type">): WayOut =>
  group.way ?? (group.type === "bug" ? "clear" : "open");

// One of the ways Doodle drew to pick from.
export type Way = NonNullable<NonNullable<SortGroup["plan"]>["ways"]>[number];

type Prepared = Pick<SortGroup, "plan" | "opening">;

// What Doodle asks before it is explored, with answers to tap.
export const hasOpening = ({ plan, opening }: Prepared): boolean =>
  !plan && (opening?.answers.length ?? 0) > 0;

// Doodle has a plan for it, ways, or a question: it waits for a person, at the
// top.
export const isPlanned = (group: Prepared): boolean =>
  group.plan ? group.plan.state !== "dropped" : hasOpening(group);

// What a person has to do with it, where that is more than one press. The
// questions of the way that has the most.
export function needOf(
  group: Prepared,
):
  | { need: "pick" | "decide"; ways: number; questions: number }
  | { need: "together" }
  | null {
  if (hasOpening(group)) return { need: "together" };
  const ways = group.plan?.state === "planned" ? group.plan.ways : undefined;
  if (!ways) return null;
  const questions = Math.max(...ways.map((one) => one.details?.length ?? 0));
  return {
    need: questions > 0 ? "decide" : "pick",
    ways: ways.length,
    questions,
  };
}

// Its plan was dropped: it is an ordinary ticket, to be explored.
export const isDropped = (group: Pick<SortGroup, "plan">): boolean =>
  group.plan?.state === "dropped";
