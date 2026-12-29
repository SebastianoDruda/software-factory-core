// The next thing to do by itself: a plan a person answered for, a bug to send,
// then bugs and wishes to plan. Picked here, done by auto.ts.

import {
  MOST_WISHES,
  mayGo,
  planKind,
  waitingWishes,
  wantsPlan,
  wordsKey,
} from "./rules.ts";
import type { SortGroup } from "./sorter-helpers.ts";

export type Job = { do: "plan" | "send"; group: SortGroup };

export type Looked = {
  groups: readonly (SortGroup & { failed?: string })[];
  // The tickets being worked on now.
  working: readonly { id: string }[];
  // Sort and plan (or somebody pressed Start now), and Fix clear bugs.
  planning: boolean;
  fixBugs: boolean;
  // Whether a ticket holds an issue somebody wrote.
  issuesIn: (group: SortGroup) => boolean;
};

// Also one that may go by itself but changed since it was planned.
function unplanned(group: SortGroup, fixBugs: boolean): boolean {
  const { plan } = group;
  if (!plan) return wantsPlan(group);
  if (!fixBugs || plan.state !== "planned" || plan.answers.length > 0)
    return false;
  return (
    group.way === "clear" &&
    group.tryOut?.state === "seen" &&
    plan.of !== wordsKey(group)
  );
}

function toPlan(
  free: SortGroup[],
  groups: readonly SortGroup[],
  fixBugs: boolean,
): SortGroup | undefined {
  const bug = free.find(
    (one) => planKind(one) === "bug" && unplanned(one, fixBugs),
  );
  if (bug || waitingWishes(groups) >= MOST_WISHES) return bug;
  return free.find((one) => planKind(one) === "wish" && wantsPlan(one));
}

export function nextJob(looked: Looked): Job | null {
  const { groups, planning, fixBugs, issuesIn } = looked;
  const busy = new Set(looked.working.map((one) => one.id));
  const free = groups.filter((one) => !one.failed && !busy.has(one.id));
  const due = free.find((one) => one.plan?.state === "due");
  if (due) return { do: "plan", group: due };
  const go = fixBugs
    ? free.find((one) => mayGo(one, issuesIn(one)))
    : undefined;
  if (go) return { do: "send", group: go };
  const one = planning ? toPlan(free, groups, fixBugs) : undefined;
  return one ? { do: "plan", group: one } : null;
}
