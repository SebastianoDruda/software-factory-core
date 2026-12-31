// Which clear bugs are ready to go to Bolt, so one press of a person sends
// them all. What goes by itself, only where somebody switched it on, is
// another rule (rules.ts). The rule is code, so a project's own
// files for Sieve cannot loosen it, and Sieve has no tool to hand off. A
// try-out is not needed; one that did not see the bug, or is still going,
// keeps it for its own button. Also: taking back a card Bolt has not started.

import type { KobbleStore } from "@software-factory/core";

import type { Cards } from "../../cards/cards.ts";
import { AUTO_FIX_LABEL } from "../../cards/fix-labels.ts";
import { shownNow } from "../../cards/shown-now.ts";
import { Refused } from "../../refused.ts";
import { issuesOf } from "./issue-acts.ts";
import type { Sorting, SortGroup } from "./sorter-helpers.ts";

export function isReady(group: SortGroup): boolean {
  const tried = group.tryOut?.state;
  return (
    group.type === "bug" &&
    group.way === "clear" &&
    group.agreed !== undefined &&
    !group.takenBack &&
    group.card === null &&
    group.exploration === null &&
    !!group.ticket?.number &&
    (tried === undefined || tried === "seen" || tried === "could-not")
  );
}

// Each ticket as the page is told it.
export const withReadiness = <Group extends SortGroup>(
  groups: readonly Group[],
): (Group & { ready?: true })[] =>
  groups.map((one) => (isReady(one) ? { ...one, ready: true } : one));

const numberOf = (id: string | null): number => Number(id?.slice(1));

// A card goes back to Signals while nobody has started on it: it moves to the
// Backlog as its ticket, and the issues that were closed into it open again.
// It is never counted as ready again.
export async function takeBack(
  at: string,
  on: { store: KobbleStore; cards: () => Cards },
): Promise<void> {
  const entry = on.store
    .sorting()
    .done.find((one) => one.at === at && one.did === "card");
  if (!entry?.group) throw new Refused("There is nothing to take back.");
  const number = numberOf(entry.id);
  const cards = on.cards();
  const { stage } = await shownNow(cards, number);
  if (stage !== "todo" && stage !== "backlog")
    throw new Refused(
      `#${String(number)} is being worked on already: stop it on the Factory page first.`,
    );
  await cards.move(number, "backlog");
  await cards.removeLabels?.(number, [AUTO_FIX_LABEL]);
  // A card held in the Backlog would else stay under Stuck.
  await cards.markStuck?.(number, false);
  await reopenMoved(on.store, entry.group, number, cards);
  restore(on.store, entry.group, number, entry);
}

async function reopenMoved(
  store: KobbleStore,
  group: SortGroup,
  number: number,
  cards: Cards,
): Promise<void> {
  if (!cards.reopen) return;
  const signals = group.signals.flatMap((id) => store.get("signals", id) ?? []);
  for (const { issue } of issuesOf(signals))
    if (issue.number !== number) await cards.reopen(issue.number);
}

function restore(
  store: KobbleStore,
  group: SortGroup,
  number: number,
  entry: Sorting["done"][number],
): void {
  for (const id of group.signals) {
    const signal = store.get("signals", id);
    if (signal) store.put("signals", { ...signal, status: "new", to: null });
  }
  // A ticket that was on this computer only is the card from now on.
  const ticket = group.ticket?.number
    ? group.ticket
    : {
        number,
        url: null,
        borrowed: false,
        wrote: null,
        theirs: true,
      };
  const now = store.sorting();
  const groups = [...now.groups];
  groups.splice(entry.place ?? groups.length, 0, {
    ...group,
    ticket,
    takenBack: true,
  });
  store.saveSorting({
    ...now,
    groups,
    done: now.done.filter((one) => one !== entry && one.at !== entry.at),
  });
}
