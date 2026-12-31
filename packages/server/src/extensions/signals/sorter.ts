// Sieve on the Signals page: goes through what waits only when the team
// presses Go through them, one round at a time (sieve-round.ts): an agent
// with its own files and tools, which files the signals onto tickets
// (sieve-write.ts). Then what the team does with each ticket: hand it off (a
// card in To do, or the quotes added to the open card it is the same as),
// explore it or dismiss it. What was done is listed under Done.

import type { ReadyCheck } from "../../cards/readiness.ts";
import type {
  Claude,
  Exploration,
  KobbleStore,
  PersonaTest,
} from "@software-factory/core";

import type { Cards } from "../../cards/cards.ts";
import type { IdeasPlug } from "../../plugs/ideas.ts";
import { Refused } from "../../refused.ts";
import { dismissSignals, exploreSignals } from "./actions.ts";
import { closeTicket } from "./issue-acts.ts";
import { type Tickets, WAITING } from "./tickets.ts";
import { handOffGroups } from "./hand-off.ts";
import { type Done, finish, type Into } from "./done.ts";
import { answered, closeJoined } from "./proposals.ts";
import type { SignalsPlug } from "../../plugs/signals.ts";
import type { AutoView } from "./auto-view.ts";
import { pick, sketchesOf } from "./picked.ts";
import { ideaOf } from "./plan-card.ts";
import type { Wait } from "./rules.ts";
import { type SieveCard, textsWaiting } from "./sieve-deps.ts";
import { historyOf } from "./sieve-history.ts";
import { Round, unsortedOf } from "./sieve-round.ts";
import { freshOf, type SortGroup, stillOpen } from "./sorter-helpers.ts";
import {
  arranged,
  doneView,
  type SortingView,
  withWaits,
} from "./sorting-view.ts";
import { withReadiness } from "./ready.ts";
import { heldSignals, WorkingThings } from "./working.ts";

export type { SortingView };

type SorterOptions = {
  claude: Claude;
  project: string;
  // The project's factory/ folder, for its own Sieve files.
  factory: string;
  // Signals' plug: what is taken out of a text is kept there.
  report: SignalsPlug["report"];
  // The records, or null before the factory is made.
  store: () => KobbleStore | null;
  // What Sieve may look at beside the signals (other extensions' plugs).
  explorations: () => Exploration[];
  cards: () => SieveCard[];
  test: (id: string) => PersonaTest | null;
  // Writes the things to the board (tickets.ts); without it they stay here.
  tickets?: Pick<Tickets, "sync">;
  // Something changed for the page.
  changed: () => void;
  // Done before Sieve reads the signals (the board's Backlog read in).
  prepare?: () => Promise<void>;
  auto?: () => AutoView;
  waits?: (group: SortGroup) => Wait | null;
  // A round is over, however it ended.
  sorted?: () => void;
  // Holds what only Kobble can fix before it goes to To do
  // (cards/readiness.ts).
  ready?: ReadyCheck;
  // The signals of issues another computer sorts.
  elsewhere?: (signals: readonly string[]) => Promise<string[]>;
};

export class Sorter {
  private running: Promise<void> | null = null;
  private round: Round | null = null;
  private problem: string | null = null;
  // Stop was pressed during the last round: nothing starts another by itself.
  private halted = false;
  private readonly options: SorterOptions;
  private readonly working: WorkingThings;
  // New signals another computer has, left to it.
  private theirs = new Set<string>();

  constructor(options: SorterOptions) {
    this.options = options;
    this.working = new WorkingThings(options.changed);
  }

  private records(): KobbleStore {
    const store = this.options.store();
    if (!store) throw new Refused("There is no factory yet.");
    return store;
  }

  view(): SortingView {
    return withWaits(this.state(), this.options);
  }

  // The same, without what happens by itself (which reads this).
  state(): Omit<SortingView, "auto"> {
    const store = this.options.store();
    const sorting = store?.sorting() ?? null;
    const working = this.working.list();
    const held = heldSignals(sorting?.groups ?? [], working);
    return {
      sorting: this.running !== null,
      at: sorting?.at ?? null,
      groups: sorting
        ? this.working.withFailed(
            withReadiness(
              stillOpen(sorting, new Set([...freshOf(store), ...held])),
            ),
          )
        : [],
      working,
      done: doneView(sorting),
      unsorted: unsortedOf(store).filter((id) => !this.theirs.has(id)),
      problem: this.problem,
      ...this.roundView(store),
      ...arranged(store, sorting),
      last: sorting?.last ?? [],
      learned: sorting?.learned ?? [],
    };
  }

  // The round that is going, if one is.
  private roundView(store: KobbleStore | null) {
    return {
      doing: this.round?.doing ?? null,
      progress: this.round?.progress() ?? null,
      texts: textsWaiting(store).length,
    };
  }

  // Go through them: all that waits, once; pressed again during a round,
  // the same round.
  sort(): Promise<void> {
    this.running ??= this.once().finally(() => {
      this.running = null;
      this.round = null;
      this.options.changed();
      this.options.sorted?.();
    });
    this.options.changed();
    return this.running;
  }

  // Stop: what is placed stays, the rest still waits.
  stop(): void {
    this.halted = this.round !== null;
    this.round?.halt(this.options.claude);
    this.options.changed();
  }

  get stopped(): boolean {
    return this.halted;
  }

  // As it stands now; refused when it is gone.
  thing(id: string): SortGroup {
    const group = this.view().groups.find((one) => one.id === id);
    if (!group) throw new Refused(`There is no thing “${id}”.`);
    return group;
  }

  // The things being handed off or dismissed now.
  busy(): Set<string> {
    return new Set(this.working.list().map((one) => one.id));
  }

  // Brings the board in line after a person changed the tickets.
  writeBoard(): Promise<void> {
    return this.options.tickets?.sync() ?? Promise.resolve();
  }

  // Puts the things that stayed on this computer on the board too.
  async putOnBoard(): Promise<void> {
    this.change((groups) =>
      groups.map((one) => (one.ticket ? one : { ...one, ticket: WAITING })),
    );
    await this.options.tickets?.sync();
  }

  // A person closed a thing's ticket, or moved it on, on the board.
  decided(id: string, did: "card" | "dismissed", number: number): void {
    const group = this.view().groups.find((one) => one.id === id);
    if (!group) return;
    const to = did === "card" ? `#${String(number)}` : null;
    const store = this.records();
    for (const one of group.signals) {
      const signal = store.get("signals", one);
      if (signal)
        store.put("signals", {
          ...signal,
          status: did === "card" ? "fixed" : "dismissed",
          to,
        });
    }
    this.finish(group, { did, to });
  }

  // Yes or No to one of Sieve's proposals for a thing (proposals.ts): Yes
  // changes the things, No only takes the proposal away.
  answer(id: string, proposal: string, yes: boolean): void {
    const { proposals } = this.thing(id);
    this.working.free(id);
    const other = proposals.find((one) => one.id === proposal)?.with;
    if (other) this.working.free(other);
    const before = this.records().sorting().groups;
    this.change((groups) => answered(groups, id, proposal, yes));
    closeJoined(this.records(), before, id);
    void this.options.tickets?.sync();
  }

  // Forgets why things did not go, so they are tried again.
  forget(): void {
    this.working.failed.clear();
  }

  // Why a thing did not go, said on it while the server runs.
  failed(id: string, why: string): void {
    this.working.failed.set(id, why);
    this.options.changed();
  }

  // What the team decided, before it is sent on.
  pick(id: string, body: unknown): void {
    this.working.free(id);
    pick(this.records(), id, body);
  }

  // Hand off (hand-off.ts), with Doodle's plan when it has one. `alone`: it
  // goes by itself.
  async handOff(
    id: string,
    cards: () => Cards,
    alone?: { alone: boolean },
  ): Promise<Done> {
    const [done] = await this.handOffAll([id], cards, alone);
    if (!done) throw new Refused(`There is no thing “${id}”.`);
    return done;
  }

  // Hand off several, one after the other: one that cannot go says why, the
  // others still go, and then the first reason is thrown. One that is gone or
  // being handed off already is left out, unless none is left.
  async handOffAll(
    ids: readonly string[],
    cards: () => Cards,
    alone?: { alone: boolean },
  ): Promise<Done[]> {
    // A thing still waiting for its issue is written first.
    const unwritten = this.view().groups.some(
      (one) => ids.includes(one.id) && one.ticket?.number === null,
    );
    if (unwritten) await this.options.tickets?.sync();
    const groups = this.working
      .toStart(ids, this.view().groups)
      .map((id) => this.thing(id));
    return this.working.during(
      groups.map((one) => one.id),
      "handoff",
      () =>
        handOffGroups(
          groups,
          {
            store: this.records(),
            project: this.options.project,
            cards,
            ...(this.options.ready ? { ready: this.options.ready } : {}),
            ...alone,
          },
          {
            done: (group, handed) =>
              this.finish(
                group,
                handed,
                alone ? (group.agreed ?? "") : undefined,
              ),
            failed: (group, why) => this.working.failed.set(group.id, why),
          },
        ),
    );
  }

  // `into`: an open exploration to add it to, before the one Sieve found.
  explore(id: string, ideas: IdeasPlug | null, into?: Into): Done {
    this.working.free(id);
    const group = { ...this.thing(id), ...into };
    const { exploration } = exploreSignals(this.records(), ideas, {
      ...group,
      why: ideaOf(group),
      sketches: sketchesOf(group),
      ticket: group.ticket?.number ?? null,
    });
    return this.finish(group, { did: "exploration", to: exploration.id });
  }

  // Dismiss: the issues in it are closed on the board with "Dismissed by
  // Sieve: <why>" (the thing's line).
  async dismiss(id: string, cards?: () => Cards): Promise<Done> {
    const group = this.thing(id);
    return this.working.during([id], "dismiss", async () => {
      // Its own ticket is closed too; the issues are closed below.
      const { number, borrowed } = group.ticket ?? {};
      if (cards && number && !borrowed)
        await closeTicket(cards(), number, `Dismissed by Sieve: ${group.why}`);
      await dismissSignals(
        this.records(),
        group.signals,
        cards ? { cards, why: group.why } : undefined,
      );
      return this.finish(group, { did: "dismissed", to: null });
    });
  }

  private finish(
    group: SortGroup,
    what: Parameters<typeof finish>[2],
    auto?: string,
  ): Done {
    return finish(this.records(), group, what, auto);
  }

  private change(next: (groups: SortGroup[]) => SortGroup[]): void {
    const store = this.records();
    const sorting = store.sorting();
    store.saveSorting({ ...sorting, groups: next(sorting.groups) });
    this.options.changed();
  }

  private async once(): Promise<void> {
    await this.options.prepare?.();
    const store = this.options.store();
    if (!store) return;
    this.theirs = new Set(
      (await this.options.elsewhere?.(unsortedOf(store))) ?? [],
    );
    const round = new Round(store, this.theirs);
    this.problem = null;
    this.halted = false;
    if (round.empty) return;
    this.round = round;
    this.options.changed();
    try {
      await round.run(this.options.claude, {
        store,
        project: this.options.project,
        factory: this.options.factory,
        cards: this.options.cards,
        explorations: this.options.explorations,
        report: this.options.report,
        test: this.options.test,
        history: (words) => historyOf(this.options.project, words),
        board: this.options.tickets !== undefined,
        saved: this.options.changed,
        elsewhere: this.theirs,
      });
    } catch (error) {
      this.problem =
        error instanceof Refused
          ? error.message
          : `Sieve stopped: ${String(error)}`;
    }
    // Written once, when the round is over, however it ended.
    await this.options.tickets?.sync();
  }
}
