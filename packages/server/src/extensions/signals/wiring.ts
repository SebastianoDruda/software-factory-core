// How Signals joins its parts to the other extensions' plugs: Sieve the
// sorter, and the interviews put in (interviews.ts).

import { readyCheck, type ReadyCheck } from "../../cards/readiness.ts";
import { senderOf } from "../../feedback/sender.ts";
import type { BacklogSync } from "./backlog.ts";
import { Auto } from "./auto.ts";
import { switchSettings } from "./settings.ts";
import type { Host } from "../../plugs/extension.ts";
import { Interviews } from "./interviews.ts";
import { signalsOffer } from "./offer.ts";
import { Sorter } from "./sorter.ts";
import { Tickets } from "./tickets.ts";
import { TryOuts } from "./try-out.ts";
import { whisperTranscriber } from "./transcribe.ts";

// Before a signal goes to To do: what only Kobble can fix is held and
// reported (cards/readiness.ts).
export const kobblesHeld = (host: Host): ReadyCheck =>
  readyCheck({
    claude: host.claude,
    cwd: host.project,
    toKobble: senderOf({
      project: host.project,
      factory: host.factory,
      home: () => host.kobbleHome(),
    }),
    owner: false,
  });

// Sieve, given the other extensions' plugs and the Backlog read in first, and
// what tries its bugs out (try-out.ts) and lets the clear ones go.
export function sortingOf(
  host: Host,
  backlog: BacklogSync,
): { sorter: Sorter; tries: TryOuts; tickets: Tickets; auto: Auto } {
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
      auto.look();
    },
    limited: (error) => auto.limited(error),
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
      auto.look();
    },
  });
  const auto: Auto = autoOf(host, tries, () => sorter);
  const sorter: Sorter = sorterOf(host, { backlog, tickets, auto });
  return { sorter, tries, tickets, auto };
}

// What sorts and plans by itself (auto.ts).
function autoOf(host: Host, tries: TryOuts, sorter: () => Sorter): Auto {
  return new Auto({
    claude: host.claude,
    project: host.project,
    factory: host.factory,
    store: host.records,
    cards: host.cards,
    sorter,
    tries,
    setting: switchSettings(host.factory),
    changed: () => {
      host.changed("signals");
    },
  });
}

function sorterOf(
  host: Host,
  on: { backlog: BacklogSync; tickets: Tickets; auto: Auto },
): Sorter {
  const { backlog, tickets, auto } = on;
  return new Sorter({
    ready: kobblesHeld(host),
    tickets,
    auto: () => auto.view(),
    waits: (group) => auto.waits(group),
    sorted: () => {
      auto.sorted();
    },
    elsewhere: (signals) => elsewhereOf(host, signals),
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

// The signals whose issue another computer of this board sorts. When that
// cannot be told (no connection), its issues wait for the next round.
async function elsewhereOf(
  host: Host,
  signals: readonly string[],
): Promise<string[]> {
  const store = host.records();
  const work = host.plug("work");
  if (!store || !work) return [];
  const issues = signals.flatMap((id) => {
    const number = store.get("signals", id)?.issue?.number;
    return number ? [{ id, number }] : [];
  });
  const theirs = await work
    .sortedElsewhere(issues.map((one) => one.number))
    .catch(() => issues.map((one) => one.number));
  return issues
    .filter((one) => theirs.includes(one.number))
    .map((one) => one.id);
}
