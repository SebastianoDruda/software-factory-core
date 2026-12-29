// Signals sort themselves (decision 1279): about ten minutes after the last
// new signal Sieve sorts, in as many rounds as it takes; then Doodle plans, a
// clear bug is tried out first, and, where somebody switched it on, a clear
// bug goes to Bolt. Claude's usage limit stops all of it until it resets, and
// Stop until something new comes in or somebody presses Start now. What may go
// without a person is rules.ts's, in code.
//
// `look` reads what is there and starts what can start, so it is called
// whenever something changed; `tick` also looks at the clock.

import { usageLimitUntil } from "../../claude-limit.ts";
import { signalsOf } from "./authors.ts";
import { askedAbout, logWaitOf, sendToBolt } from "./to-bolt.ts";
import { changeGroup } from "./group-change.ts";
import { logOn, Planner } from "./planner.ts";
import {
  type AutoOptions,
  type AutoView,
  doingNow,
  isoAt,
  trying,
} from "./auto-view.ts";
import { nextJob } from "./next-job.ts";
import { type Wait, waitsBecause, wantsTryOut } from "./rules.ts";
import type { Switches } from "./settings.ts";
import { textsWaiting } from "./sieve-round.ts";
import type { SortGroup } from "./sorter-helpers.ts";

// How long after the last new signal Sieve starts.
export const QUIET_MS = 10 * 60_000;
const EVERY_MS = 15_000;

export class Auto {
  private readonly options: AutoOptions;
  private readonly planner: Planner;
  private timer: NodeJS.Timeout | null = null;
  private live = false;
  // Stop was pressed: nothing starts by itself until something new comes in.
  private halted = false;
  // Somebody pressed Start now: all of it once, whatever the switches say.
  private once = false;
  private pausedUntil: number | null = null;
  // The new signals seen, when the last came, and those a round was for.
  private readonly seen = new Set<string>();
  private lastNew = 0;
  private readonly attempted = new Set<string>();
  private rounds: Promise<void> | null = null;
  private working: Promise<void> | null = null;
  private sending: string | null = null;
  // The tickets whose authors could not be told: asked again with the next
  // new signal, Start now or a switch.
  private readonly untold = new Set<string>();
  // The try-outs it asked for itself, taken back when it is stopped.
  private readonly asked = new Set<string>();

  constructor(options: AutoOptions) {
    this.options = options;
    this.planner = new Planner(options);
  }

  private clock(): number {
    return (this.options.now ?? Date.now)();
  }

  private switches(): Switches {
    return this.options.store()
      ? this.options.setting.read()
      : { sortAndPlan: false, fixBugs: false };
  }

  start(): void {
    this.close();
    this.live = true;
    this.timer = setInterval(() => {
      this.tick();
    }, EVERY_MS);
    this.timer.unref();
    this.tick();
  }

  close(): void {
    this.live = false;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  // What waits for Sieve: the new signals and the texts.
  private waiting(): string[] {
    const store = this.options.store();
    return store
      ? [
          ...this.options.sorter().state().unsorted,
          ...textsWaiting(store).map((one) => one.id),
        ]
      : [];
  }

  private fresh(): boolean {
    return this.waiting().some((id) => !this.attempted.has(id));
  }

  tick(): void {
    if (!this.live) return;
    const now = this.clock();
    this.takeIn(now);
    if (this.stillPaused(now)) return;
    if (!this.roundDue(now)) {
      this.look();
      return;
    }
    logOn(
      this.options.project,
      "signals.started",
      "New signals, and none for ten minutes",
    );
    this.sortInRounds();
  }

  // Notes when the last new signal came; one ends a Stop.
  private takeIn(now: number): void {
    for (const id of this.waiting())
      if (!this.seen.has(id)) {
        this.seen.add(id);
        this.lastNew = now;
        this.halted = false;
        this.untold.clear();
      }
  }

  private stillPaused(now: number): boolean {
    if (this.pausedUntil === null) return false;
    if (now < this.pausedUntil) return true;
    // The limit has reset: on from where it stopped.
    this.pausedUntil = null;
    this.attempted.clear();
    this.options.changed();
    return false;
  }

  private roundDue(now: number): boolean {
    if (this.halted || this.options.sorter().state().sorting) return false;
    if (!this.once && !this.switches().sortAndPlan) return false;
    return this.fresh() && (this.once || now - this.lastNew >= QUIET_MS);
  }

  // Sieve goes through what waits, round after round while it gets on: a
  // round that runs out of time keeps what it sorted.
  private sortInRounds(): void {
    for (const id of this.waiting()) this.attempted.add(id);
    this.rounds ??= (async () => {
      for (;;) {
        const before = this.waiting().length;
        await this.options.sorter().sort();
        const left = this.waiting().length;
        const over =
          this.halted ||
          this.options.sorter().stopped ||
          this.pausedUntil !== null;
        if (over || left === 0 || left >= before) return;
      }
    })().finally(() => {
      this.rounds = null;
      this.look();
    });
  }

  // A round of Sieve's is over, however it started.
  sorted(): void {
    const problem = this.options.sorter().state().problem;
    if (problem && this.limited(problem)) return;
    this.look();
  }

  // Claude's usage limit: all of it stops, keeps what is done, and goes on
  // after it resets. False for any other error.
  limited(error: string): boolean {
    const until = usageLimitUntil(error, new Date(this.clock()));
    if (!until) return false;
    if (this.pausedUntil === null)
      logOn(
        this.options.project,
        "signals.paused",
        `Until ${until.toISOString()}`,
      );
    this.pausedUntil = until.getTime();
    this.stopTries();
    this.options.changed();
    return true;
  }

  startNow(): void {
    this.halted = false;
    this.pausedUntil = null;
    this.once = true;
    this.attempted.clear();
    this.untold.clear();
    this.options.sorter().forget();
    if (this.waiting().length > 0) this.sortInRounds();
    else this.look();
    this.options.changed();
  }

  stop(): void {
    this.halted = true;
    this.once = false;
    this.options.sorter().stop();
    this.planner.stop("The team pressed Stop");
    this.stopTries();
    this.options.changed();
  }

  switch(next: Switches): void {
    this.options.setting.save(next);
    this.untold.clear();
    if (next.sortAndPlan) {
      this.halted = false;
      this.tick();
    } else {
      this.once = false;
      if (this.rounds) this.options.sorter().stop();
      this.planner.stop("Signals no longer sort by themselves");
      this.stopTries();
    }
    this.options.changed();
  }

  // Somebody stopped its try-out: from now on it waits for a person.
  tryOutStopped(id: string): void {
    this.asked.delete(id);
    const store = this.options.store();
    if (!store) return;
    changeGroup(store, id, (group) => ({ ...group, held: true }));
  }

  // A person answered a question: Doodle plans, also after a Stop.
  answered(): void {
    this.halted = false;
    this.look();
  }

  private stopTries(): void {
    for (const id of this.asked) this.options.tries.stop(id);
    this.asked.clear();
  }

  atWork(): boolean {
    return this.rounds !== null || this.working !== null;
  }

  // Waits until nothing is sorted, planned or handed off (for the tests).
  async settled(): Promise<void> {
    while (this.rounds ?? this.working) await (this.rounds ?? this.working);
  }

  private resting(): boolean {
    return (
      !this.live ||
      this.pausedUntil !== null ||
      this.rounds !== null ||
      this.options.sorter().state().sorting
    );
  }

  look(): void {
    if (this.resting() || this.halted) return;
    const { groups } = this.options.sorter().state();
    if (this.switches().sortAndPlan || this.once)
      for (const group of groups)
        if (wantsTryOut(group)) {
          this.asked.add(group.id);
          this.options.tries.start(group.id);
        }
    if (this.next()) this.work();
    // Start now is over once there is nothing left to do.
    else if (!this.working && !groups.some((one) => trying(one)))
      this.once = false;
  }

  private signalsOf = (group: SortGroup) =>
    signalsOf(this.options.store(), group);

  // Why a planned bug waits, where bugs go by themselves.
  waits = (group: SortGroup): Wait | null =>
    this.switches().fixBugs
      ? waitsBecause(group, this.signalsOf(group), this.untold.has(group.id))
      : null;

  private next(): (() => Promise<void>) | null {
    if (this.resting() || this.halted) return null;
    const { groups, working } = this.options.sorter().state();
    const { sortAndPlan, fixBugs } = this.switches();
    const job = nextJob({
      groups,
      working,
      planning: sortAndPlan || this.once,
      fixBugs,
      signalsOf: this.signalsOf,
      untold: this.untold,
    });
    if (!job) return null;
    return () => this[job.do](job.group);
  }

  private work(): void {
    this.working ??= (async () => {
      for (let job = this.next(); job; job = this.next()) await job();
    })().finally(() => {
      this.working = null;
      this.look();
      this.options.changed();
    });
  }

  private plan = async (group: SortGroup): Promise<void> => {
    try {
      await this.planner.plan(group);
      logWaitOf(this.options, this.waits, group.id);
    } catch (error) {
      const why = error instanceof Error ? error.message : String(error);
      // Said on the ticket, and not tried again until Start now or a restart.
      if (this.limited(why)) return;
      this.options.sorter().failed(group.id, why);
      logOn(this.options.project, "plan.failed", why, group);
    }
  };

  private ask = async (group: SortGroup): Promise<void> => {
    if (!(await askedAbout(this.options, this.waits, group)))
      this.untold.add(group.id);
    this.options.changed();
  };

  private send = async (group: SortGroup): Promise<void> => {
    this.sending = group.id;
    this.options.changed();
    try {
      await sendToBolt(this.options, group);
    } finally {
      this.sending = null;
    }
  };

  view(): AutoView {
    const switches = this.switches();
    const waits =
      this.live &&
      switches.sortAndPlan &&
      !this.halted &&
      this.pausedUntil === null &&
      this.options.store() !== null &&
      this.fresh();
    return {
      ...switches,
      now: this.options.store()
        ? doingNow(this.options.sorter().state(), {
            sending: this.sending,
            planning: this.planner.id,
          })
        : null,
      startsAt: isoAt(waits ? this.lastNew + QUIET_MS : null),
      pausedUntil: isoAt(this.pausedUntil),
      planning: this.planner.id,
    };
  }
}
