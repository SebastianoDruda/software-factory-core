// The one place that decides about Kobble starting again, for all the
// projects it serves (a headless Kobble has one). Starting again ends every
// project's factory, so it waits until no project has a kobold at work:
// meanwhile every builder takes no new card, and every page says what it
// waits for. Updates that ask while it waits join the same restart. Why it
// waits and why it starts again is written down before Kobble ends.

import { appendFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import type { AtWork } from "../plugs/extension.ts";

// Why: the project whose update brought the new version, the version that
// runs and the one on disk.
export type RestartReason = { project: string; from: string; to: string };

// What it waits for: each project with a kobold at work, and its cards.
export type RestartWaits = { project: string; cards: number[] }[];

// One project's factory, as a restart sees it.
export type RestartMember = {
  name: string;
  folder: string;
  // What would be cut off now; null: nothing.
  atWork: () => AtWork | null;
  // The builder takes no new card (why, in words); null: it does again.
  hold: (why: string | null) => void;
  // What the page says the restart waits for; null: nothing waits.
  waits: (waits: RestartWaits | null) => void;
  // Right before Kobble ends.
  ending: () => void;
  // The parts running now, to start again after it.
  parts: () => string[];
};

// What runs in each project, to start again after the restart.
export type RunningParts = { folder: string; parts: string[] }[];

export const WAITING_FOR_KOBOLDS =
  "The new Kobble starts when the kobolds are done";

export type RestartsOptions = {
  // Ends Kobble and starts it again.
  restart: (
    reasons: [RestartReason, ...RestartReason[]],
    running: RunningParts,
  ) => Promise<void>;
  // Writes down a line about a restart.
  note?: (line: string) => void;
  // How long to wait between two looks at whether the kobolds are done.
  waitMs?: number;
};

// A line in Kobble's home folder (restarts.log) and in its window.
export function restartLog(home: string): (line: string) => void {
  return (line) => {
    process.stdout.write(`${line}\n`);
    try {
      mkdirSync(home, { recursive: true });
      appendFileSync(
        join(home, "restarts.log"),
        `${new Date().toISOString()} ${line}\n`,
      );
    } catch (error) {
      // Not writable: said in the window at least; the restart goes on.
      process.stderr.write(`Could not write restarts.log: ${String(error)}\n`);
    }
  };
}

export class Restarts {
  private readonly options: RestartsOptions;
  private readonly members = new Set<RestartMember>();
  private readonly held = new Set<RestartMember>();
  private reasons: RestartReason[] = [];
  private pending: Promise<void> | null = null;
  private readonly closing = new AbortController();

  constructor(options: RestartsOptions) {
    this.options = options;
  }

  // A project's factory opened; answers how it leaves again.
  join(member: RestartMember): () => void {
    this.members.add(member);
    // Opened while a restart waits: it takes no new card either.
    if (this.pending) this.hold(member);
    return () => {
      this.members.delete(member);
      this.held.delete(member);
    };
  }

  // Starts Kobble again once no kobold is at work in any project.
  ask(reason: RestartReason): Promise<void> {
    this.reasons.push(reason);
    this.pending ??= this.whenDone().finally(() => {
      this.pending = null;
      this.reasons = [];
    });
    return this.pending;
  }

  // Kobble is stopping (a person's stop): nothing waits or starts again.
  close(): void {
    this.closing.abort();
  }

  private hold(member: RestartMember): void {
    if (this.held.has(member)) return;
    this.held.add(member);
    member.hold(WAITING_FOR_KOBOLDS);
  }

  private async whenDone(): Promise<void> {
    try {
      if (!(await this.untilNobodyWorks())) return;
      this.note(
        `Kobble starts again: ${this.why()}. No kobold is at work in ${[...this.members].map((one) => one.name).join(", ")}.`,
      );
      const running = [...this.members].map((one) => ({
        folder: one.folder,
        parts: one.parts(),
      }));
      for (const member of this.members) {
        member.waits(null);
        member.ending();
      }
      await this.options.restart(
        this.reasons as [RestartReason, ...RestartReason[]],
        running,
      );
    } catch (error) {
      this.note(`Kobble could not start again: ${String(error)}`);
      for (const member of this.members) member.waits(null);
      for (const member of this.held) member.hold(null);
      this.held.clear();
      throw error;
    }
  }

  // False when Kobble is stopped meanwhile.
  private async untilNobodyWorks(): Promise<boolean> {
    const { signal } = this.closing;
    let said = "";
    while (!signal.aborted) {
      for (const member of this.members) this.hold(member);
      const waits = this.busy();
      if (waits.length === 0) return true;
      const line = `Kobble waits to start again (${this.why()}) for ${waits.map(named).join(", ")}.`;
      if (line !== said) this.note(line);
      said = line;
      for (const member of this.members) member.waits(waits);
      await sleep(this.options.waitMs ?? 10_000, undefined, { signal }).catch(
        () => undefined,
      );
    }
    return false;
  }

  private busy(): RestartWaits {
    return [...this.members].flatMap((member) => {
      const work = member.atWork();
      return work ? [{ project: member.name, cards: work.cards }] : [];
    });
  }

  private why(): string {
    return this.reasons
      .map(
        ({ project, from, to }) =>
          `the update of ${project} brought ${to} (running ${from})`,
      )
      .join("; ");
  }

  private note(line: string): void {
    this.options.note?.(line);
  }
}

function named({ project, cards }: RestartWaits[number]): string {
  const numbers = cards.map((number) => `#${String(number)}`).join(", ");
  return cards.length === 0 ? project : `${project} ${numbers}`;
}
