// How Signals joins its parts to the other extensions' plugs: Sieve the
// sorter, and the interviews put in (interviews.ts).

import type { BacklogSync } from "./backlog.ts";
import { ByItself } from "./by-itself.ts";
import {
  bugsGoByThemselves,
  chooseBugsByThemselves,
} from "./by-itself-setting.ts";
import type { Host } from "../../plugs/extension.ts";
import { Interviews } from "./interviews.ts";
import { signalsOffer } from "./offer.ts";
import { Sorter } from "./sorter.ts";
import { Tickets } from "./tickets.ts";
import { TryOuts } from "./try-out.ts";
import { whisperTranscriber } from "./transcribe.ts";

// Sieve, given the other extensions' plugs and the Backlog read in first, and
// what tries its bugs out (try-out.ts) and lets the clear ones go.
export function sortingOf(
  host: Host,
  backlog: BacklogSync,
): { sorter: Sorter; tries: TryOuts; tickets: Tickets; byItself: ByItself } {
  const tries = new TryOuts({
    claude: host.claude,
    project: host.project,
    store: host.records,
    work: () => host.plug("work"),
    browser: host.browser,
    test: (id) => host.plug("tests")?.of([id])[0] ?? null,
    report: signalsOffer(host.store, () => host.plug("ideas")).report,
    changed: () => {
      host.changed("signals");
    },
    ended: () => {
      byItself.look();
    },
  });
  // The sorter and the tickets call each other once both are there.
  const tickets: Tickets = new Tickets({
    store: host.records,
    cards: host.cards,
    board: () => host.plug("work")?.view()?.cards ?? [],
    busy: () => sorter.busy(),
    decided: (id, did, number) => {
      sorter.decided(id, did, number);
    },
    changed: () => {
      host.changed("signals");
      // A ticket written to the board now may go.
      byItself.look();
    },
  });
  const byItself: ByItself = byItselfOf(host, tries, () => sorter);
  const sorter: Sorter = sorterOf(host, { backlog, tickets, byItself });
  return { sorter, tries, tickets, byItself };
}

// Clear bugs that go to Bolt without anybody pressing (by-itself.ts).
function byItselfOf(
  host: Host,
  tries: TryOuts,
  sorter: () => Sorter,
): ByItself {
  return new ByItself({
    claude: host.claude,
    project: host.project,
    factory: host.factory,
    store: host.records,
    cards: host.cards,
    sorter,
    tries,
    setting: {
      read: () => bugsGoByThemselves(host.factory),
      save: (on) => {
        chooseBugsByThemselves(host.factory, on);
      },
    },
    changed: () => {
      host.changed("signals");
    },
  });
}

function sorterOf(
  host: Host,
  on: { backlog: BacklogSync; tickets: Tickets; byItself: ByItself },
): Sorter {
  const { backlog, tickets, byItself } = on;
  return new Sorter({
    tickets,
    byItself: () => byItself.view(),
    sorted: () => {
      byItself.look();
    },
    claude: host.claude,
    project: host.project,
    factory: host.factory,
    report: signalsOffer(host.store, () => host.plug("ideas")).report,
    store: host.records,
    explorations: () => host.plug("ideas")?.all() ?? [],
    // The board's cards as the builder last read them: not the Backlog's
    // ideas, which are signals themselves.
    cards: () => {
      const work = host.plug("work");
      const ideas = new Set((work?.ideas() ?? []).map((one) => one.number));
      return (work?.view()?.cards ?? [])
        .filter((card) => !ideas.has(card.number))
        .map(({ number, title, stage, closed }) => ({
          number,
          title,
          stage,
          closed,
        }));
    },
    prepare: () => backlog.run(),
    test: (id) => host.plug("tests")?.of([id])[0] ?? null,
    changed: () => {
      host.changed("signals");
    },
  });
}

// Interviews put in: read here, transcribed here, made into signals, and
// Sieve goes through them (interviews.ts).
export function interviewsOf(host: Host, sorter: Sorter): Interviews {
  return new Interviews({
    store: host.store,
    transcribe: whisperTranscriber(),
    sort: async () => {
      await sorter.sort();
      return sorter.view().problem;
    },
    stopped: () => sorter.stopped,
    changed: () => {
      host.changed("signals");
    },
  });
}
