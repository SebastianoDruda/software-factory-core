// How Home is arranged, worked out apart from the page so it is checked on
// its own. Home is a list of blocks, each brought by an extension, shown in
// an order the team chose and kept for the whole team (factory/home.json).
// Only the blocks of installed extensions are offered; a block whose
// extension is removed leaves Home and comes back, in its place, with it.

import type { AddOnView } from "../api/client.ts";
import type { KeptLayout } from "../api/schemas/home.ts";

// The arrangement as the page works with it: every block has a width.
export type Layout = { order: string[]; hidden: string[]; half: string[] };

// The blocks no extension brings: the core's own.
export const CORE_BLOCKS = ["system"];

// The blocks that are half width until somebody says otherwise; a team's own
// are full.
const USUALLY_HALF = [
  "waiting",
  "exploring",
  "building",
  "todo",
  "per-day",
  "merged",
  "version",
  "untried",
  "reported",
  "system",
];

// Home before anybody arranged it: what waits and what is explored beside
// each other, the factory's week, the last signals. Every other block starts
// off Home.
const ON_HOME = ["waiting", "exploring", "factory", "signals"];
const OFF_HOME = [
  "building",
  "todo",
  "per-day",
  "merged",
  "version",
  "untried",
  "reported",
  "system",
  "loop",
];

export const START: Layout = {
  order: [...ON_HOME, ...OFF_HOME],
  hidden: OFF_HOME,
  half: USUALLY_HALF,
};

// The extension that brings each block, installed or not.
export function ownersOf(addOns: AddOnView[]): Map<string, AddOnView> {
  const owners = new Map<string, AddOnView>();
  for (const addOn of addOns)
    for (const block of addOn.brings.blocks) owners.set(block, addOn);
  return owners;
}

// A layout kept before a block existed gets it, off Home, at the end, in its
// usual width; one kept before widths has each block in its usual width.
export function whole(layout: KeptLayout, known: Iterable<string>): Layout {
  const added = [...new Set([...START.order, ...known])].filter(
    (id) => !layout.order.includes(id),
  );
  const half = layout.half
    ? [...layout.half, ...added.filter((id) => USUALLY_HALF.includes(id))]
    : USUALLY_HALF;
  return {
    order: [...layout.order, ...added],
    hidden: [...layout.hidden, ...added],
    half,
  };
}

// The layout to start from: the team's, or the usual start.
export function layoutFrom(
  kept: KeptLayout | null,
  addOns: AddOnView[],
): Layout {
  return whole(kept ?? START, ownersOf(addOns).keys());
}

// The ids of the blocks Home can offer: the core's, and those an installed
// extension brings.
export function offeredOf(addOns: AddOnView[]): Set<string> {
  return new Set([
    ...CORE_BLOCKS,
    ...addOns.filter((addOn) => addOn.on).flatMap((one) => one.brings.blocks),
  ]);
}

// The blocks Home shows now, from the top.
export const shownOf = (layout: Layout, offered: Set<string>): string[] =>
  layout.order.filter((id) => !layout.hidden.includes(id) && offered.has(id));

// A block dropped on another takes its place: before it when it came from
// below, after it when it came from above.
export function moveOnto(
  order: string[],
  id: string,
  target: string,
): string[] {
  const at = order.indexOf(target);
  if (id === target || at < 0) return order;
  const rest = order.filter((one) => one !== id);
  rest.splice(at, 0, id);
  return rest;
}

// A block one place up or down among the ones shown.
export function nudge(
  layout: Layout,
  id: string,
  by: -1 | 1,
  offered: Set<string>,
): Layout {
  const shown = shownOf(layout, offered);
  const next = shown[shown.indexOf(id) + by];
  if (!next) return layout;
  const order = [...layout.order];
  const a = order.indexOf(id);
  const b = order.indexOf(next);
  order[a] = next;
  order[b] = id;
  return { ...layout, order };
}

// A block taken off Home keeps its place in the order.
export const hide = (layout: Layout, id: string): Layout =>
  layout.hidden.includes(id)
    ? layout
    : { ...layout, hidden: [...layout.hidden, id] };

// A block added goes to the end of Home.
export function add(layout: Layout, id: string, offered: Set<string>): Layout {
  const rest = layout.order.filter((one) => one !== id);
  const seen = shownOf({ ...layout, order: rest }, offered);
  const last = seen.at(-1);
  rest.splice(last ? rest.indexOf(last) + 1 : rest.length, 0, id);
  return {
    ...layout,
    order: rest,
    hidden: layout.hidden.filter((one) => one !== id),
  };
}

export const setHalf = (layout: Layout, id: string, half: boolean): Layout => ({
  ...layout,
  half: half
    ? [...new Set([...layout.half, id])]
    : layout.half.filter((one) => one !== id),
});

// A block's name and line: words by its id; one the catalogue does not know
// (a team's own) shows its id.
export function wordOf(map: Record<string, string>, id: string): string {
  return Object.hasOwn(map, id) ? (map[id] ?? id) : id;
}
