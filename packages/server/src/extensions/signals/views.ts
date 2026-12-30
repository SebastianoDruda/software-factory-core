// What the Signals page shows, worked out from the signals, with the
// personas' names and faces (Personas' plug), the tests going on
// (Testing's) and the column a fix is in (the Factory's).

import type { KobblePersona, KobbleStore } from "@software-factory/core";

import {
  newestFirst,
  type SignalRow,
  signalRows,
} from "../../kobble/signal-rows.ts";
import type { TestNow } from "../../plugs/tests.ts";
import type { WorkPlug } from "../../plugs/work.ts";
import type { InterviewView } from "./interviews.ts";
import type { SortingView } from "./sorter.ts";
import { waitingCount } from "./sorter-helpers.ts";
import type { SyncView } from "./sync.ts";
import { heldSignals } from "./working.ts";

export type SignalsView = {
  // The new signals, newest first.
  signals: SignalRow[];
  // What waits for a person (sorter-helpers.ts): the number beside Signals.
  counts: { waiting: number };
  // Whether anything ever came in, handled or not: the page that never had
  // anything says what it is for.
  heard: boolean;
  sync: SyncView;
  // The tests running or waiting.
  tests: TestNow[];
  // Sieve's suggestions for the new signals.
  sorting: SortingView;
  // The interviews put in, the last first, with what is going on in each.
  interviews: InterviewView[];
};

// What the page shows beside the signals, from the other extensions: none
// of it while they are not installed.
export type Around = {
  personas: KobblePersona[];
  tests: TestNow[];
  // The column of an issue ("#41") on the board, in words.
  column: (issue: string) => string | null;
  // Whether a card is past To do, so it can no longer be taken back.
  started: (issue: string) => boolean;
  // Whether a card held for Kobble still waits for it.
  stillHeld: (issue: string) => boolean;
  sorting: SortingView;
  interviews: InterviewView[];
};

// Whether a card held for Kobble when it was handed off still waits for it:
// in no column, and not stuck over something else since (Let it try again,
// and the builder stopped on it). One the board does not show yet does.
export function stillHeld(
  issue: string,
  work: Pick<WorkPlug, "column" | "view"> | null,
): boolean {
  if (work?.column(issue)) return false;
  const stuck = work
    ?.view()
    ?.stuck?.find((one) => `#${String(one.number)}` === issue);
  if (!stuck) return true;
  return stuck.finish?.result === "factory_problem" && !!stuck.finish.held;
}

export function signalsView(
  store: KobbleStore,
  sync: SyncView,
  around: Around,
): SignalsView {
  const all = store.all("signals");
  // A thing still being worked on keeps its signals' words on the page.
  const held = new Set(
    heldSignals(around.sorting.groups, around.sorting.working),
  );
  const shown = newestFirst(
    all.filter((signal) => signal.status === "new" || held.has(signal.id)),
  );
  return {
    signals: signalRows(shown, around.personas).map((row) => ({
      ...row,
      workColumn:
        row.already?.kind === "work" ? around.column(row.already.id) : null,
    })),
    counts: { waiting: waitingCount(store) },
    heard: all.length > 0 || around.interviews.length > 0,
    sync,
    tests: around.tests,
    interviews: around.interviews,
    sorting: {
      ...around.sorting,
      done: around.sorting.done.map(({ held, ...one }) => ({
        ...one,
        ...(held && one.id !== null && around.stillHeld(one.id) && { held }),
        column:
          one.did === "card" && one.id !== null ? around.column(one.id) : null,
        takeBack: one.takeBack && !(one.id !== null && around.started(one.id)),
      })),
    },
  };
}

// The signals already handled, the last first: what became of each.
export function handledView(
  store: KobbleStore,
  personas: KobblePersona[],
): { signals: SignalRow[] } {
  const handled = store
    .all("signals")
    .filter((signal) => signal.status !== "new");
  return { signals: signalRows(newestFirst(handled), personas) };
}
