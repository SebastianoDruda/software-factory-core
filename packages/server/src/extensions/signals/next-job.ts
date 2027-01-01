// The next thing to do by itself: a plan a person answered for, a bug to send,
// then bugs and wishes to plan, and open tickets to think ahead for. Picked here, done by auto.ts.

import type { KobbleSignal } from "@software-factory/core";

import {
  couldGo,
  mayGo,
  MOST_OPENINGS,
  MOST_WISHES,
  planKind,
  plansAgain,
  waitingOpenings,
  waitingWishes,
  wantsOpening,
  wantsPlan,
} from "./rules.ts";
import type { SortGroup } from "./sorter-helpers.ts";

// ask: who wrote the issues a bug came from, before it may be sent.
export type Job = { do: "plan" | "send" | "ask"; group: SortGroup };

export type Looked = {
  groups: readonly (SortGroup & { failed?: string })[];
  // The tickets being worked on now.
  working: readonly { id: string }[];
  // Sort and plan (or somebody pressed Start now), and Fix clear bugs.
  planning: boolean;
  fixBugs: boolean;
  // The ticket's signals.
  signalsOf: (group: SortGroup) => KobbleSignal[];
  // The tickets whose authors could not be told.
  untold: ReadonlySet<string>;
};

// Also one that may go by itself once it is planned again.
const unplanned = (group: SortGroup, looked: Looked): boolean => {
  if (!group.plan) return wantsPlan(group);
  return looked.fixBugs && plansAgain(group, looked.signalsOf(group));
};

function toPlan(free: SortGroup[], looked: Looked): SortGroup | undefined {
  const bug = free.find(
    (one) => planKind(one) === "bug" && unplanned(one, looked),
  );
  if (bug || waitingWishes(looked.groups) >= MOST_WISHES) return bug;
  const small = free.find((one) => planKind(one) === "wish" && wantsPlan(one));
  if (small || waitingOpenings(looked.groups) >= MOST_OPENINGS) return small;
  return free.find(wantsOpening);
}

// A bug to send, or one whose authors are to be asked about first.
function toBolt(free: SortGroup[], looked: Looked): Job | null {
  const { signalsOf, untold } = looked;
  for (const group of free) {
    const signals = signalsOf(group);
    if (mayGo(group, signals)) return { do: "send", group };
    if (couldGo(group, signals) && !untold.has(group.id))
      return { do: "ask", group };
  }
  return null;
}

export function nextJob(looked: Looked): Job | null {
  const { groups, planning, fixBugs } = looked;
  const busy = new Set(looked.working.map((one) => one.id));
  const free = groups.filter((one) => !one.failed && !busy.has(one.id));
  const due = free.find((one) => one.plan?.state === "due");
  if (due) return { do: "plan", group: due };
  const go = fixBugs ? toBolt(free, looked) : null;
  if (go) return go;
  const one = planning ? toPlan(free, looked) : undefined;
  return one ? { do: "plan", group: one } : null;
}
