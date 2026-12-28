// Clear bugs go to Bolt by themselves, where somebody switched that on
// (by-itself-setting.ts): Sieve tries each one out (try-out.ts), one it saw
// happen is planned (bug-plan.ts) and handed off, one after the other. The
// rule is code, so a project's own files for Sieve cannot loosen it. A person
// decides about everything else: a bug that was not seen, one somebody had a
// hand in, somebody else's issue, and one the plan has a question about.
//
// `look` reads what is there and starts what can start, so it is called
// whenever something changed, and again after a restart.

import { randomUUID } from "node:crypto";
import { basename } from "node:path";

import {
  type Claude,
  type KobbleStore,
  type LogEvent,
  logEvent,
} from "@software-factory/core";

import type { Cards } from "../../cards/cards.ts";
import { type BugPlan, planBug } from "./bug-plan.ts";
import { isReady } from "./ready.ts";
import { touched } from "./sieve-deps.ts";
import type { Sorter } from "./sorter.ts";
import type { SortGroup } from "./sorter-helpers.ts";
import type { TryOuts } from "./try-out.ts";

export type ByItselfView = {
  on: boolean;
  // The ticket whose fix is being planned now.
  planning: string | null;
};

type Options = {
  claude: Claude;
  project: string;
  factory: string;
  store: () => KobbleStore | null;
  cards: () => Cards;
  sorter: () => Pick<Sorter, "view" | "handOff" | "failed">;
  tries: Pick<TryOuts, "start" | "stop">;
  setting: { read: () => boolean; save: (on: boolean) => void };
  changed: () => void;
};

// Whether a ticket may go without a person, once it was seen.
export const mayGo = (group: SortGroup): boolean =>
  isReady(group) &&
  !group.held &&
  !touched(group) &&
  !group.ticket?.borrowed &&
  // One from another computer is that computer's.
  group.signals.length > 0;

export class ByItself {
  private readonly options: Options;
  private going: Promise<void> | null = null;
  private at: { id: string; session: string } | null = null;
  // The try-outs it asked for itself, taken back when it is switched off.
  private readonly asked = new Set<string>();

  constructor(options: Options) {
    this.options = options;
  }

  view(): ByItselfView {
    return { on: this.on(), planning: this.at?.id ?? null };
  }

  private on(): boolean {
    return this.options.store() !== null && this.options.setting.read();
  }

  switch(on: boolean): void {
    this.options.setting.save(on);
    if (on) this.look();
    else this.end();
    this.options.changed();
  }

  // Switched off: what is not with Bolt yet stays where it is.
  private end(): void {
    for (const id of this.asked) this.options.tries.stop(id);
    this.asked.clear();
    if (this.at)
      this.options.claude.interrupt?.(
        this.at.session,
        "Clear bugs no longer go by themselves",
      );
  }

  // Somebody stopped its try-out: from now on it waits for a person.
  stopped(id: string): void {
    this.asked.delete(id);
    if (this.on()) this.hold(id, { why: "stopped" });
  }

  atWork(): boolean {
    return this.going !== null;
  }

  // Waits until nothing is planned or handed off (for the tests).
  async settled(): Promise<void> {
    while (this.going) await this.going;
  }

  look(): void {
    if (!this.on() || this.options.sorter().view().sorting) return;
    for (const { id, tryOut } of this.waiting())
      if (!tryOut) {
        this.asked.add(id);
        this.options.tries.start(id);
      }
    if (this.next()) this.go();
  }

  private waiting(): SortGroup[] {
    const { groups, working } = this.options.sorter().view();
    const busy = new Set(working.map((one) => one.id));
    return groups.filter(
      (one) => mayGo(one) && !one.failed && !busy.has(one.id),
    );
  }

  // The first one seen that may go now.
  private next(): SortGroup | undefined {
    return this.on()
      ? this.waiting().find((one) => one.tryOut?.state === "seen")
      : undefined;
  }

  private go(): void {
    this.going ??= (async () => {
      for (let one = this.next(); one; one = this.next()) await this.one(one);
    })().finally(() => {
      this.going = null;
      this.options.changed();
    });
  }

  private async one(group: SortGroup): Promise<void> {
    const { id } = group;
    this.asked.delete(id);
    try {
      const plan = await this.plan(group);
      // Switched off, or a person had a hand in it meanwhile.
      if (!this.still(group)) return;
      if ("ask" in plan) {
        this.hold(id, { why: "asks", ask: plan.ask });
        this.log(
          "bug.waits",
          "Planning it left a question for the team",
          group,
        );
        return;
      }
      await this.options
        .sorter()
        .handOff(id, this.options.cards, { plan: plan.plan });
      this.log("bug.sent", "It is clear, was seen and is planned", group);
    } catch (error) {
      if (!this.on()) return;
      const why = error instanceof Error ? error.message : String(error);
      // Said on the ticket, and not tried again until Kobble starts again.
      this.options.sorter().failed(id, why);
      this.log("bug.waits", why, group);
    }
  }

  private async plan(group: SortGroup): Promise<BugPlan> {
    const { claude, project, factory } = this.options;
    this.at = { id: group.id, session: randomUUID() };
    this.options.changed();
    try {
      return await planBug(claude, {
        group,
        project,
        factory,
        session: this.at.session,
      });
    } finally {
      this.at = null;
      this.options.changed();
    }
  }

  // The ticket is as it was planned.
  private still(before: SortGroup): boolean {
    const now = this.on()
      ? this.waiting().find((one) => one.id === before.id)
      : undefined;
    return (
      now !== undefined &&
      now.title === before.title &&
      now.detail === before.detail &&
      now.tryOut?.at === before.tryOut?.at
    );
  }

  private hold(id: string, held: NonNullable<SortGroup["held"]>): void {
    const store = this.options.store();
    if (!store) return;
    const sorting = store.sorting();
    store.saveSorting({
      ...sorting,
      groups: sorting.groups.map((one) =>
        one.id === id ? { ...one, held } : one,
      ),
    });
    this.options.changed();
  }

  private log(what: LogEvent, why: string, { ticket }: SortGroup): void {
    logEvent({
      what,
      why,
      project: basename(this.options.project),
      ...(ticket?.number ? { card: ticket.number } : {}),
    });
  }
}
