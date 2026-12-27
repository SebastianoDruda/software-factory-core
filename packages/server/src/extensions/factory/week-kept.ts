// Home's numbers, read from the code host once and kept: Home shows at once
// with what is kept, and the code host is asked again only when a card was
// merged, a new day began, or the board was read again a while after the
// last time. The page is told when the numbers change.

import type { CodeHost } from "../../code-host.ts";
import type { WorkView } from "../../api.ts";
import { passedOver } from "../../log/passed-over.ts";
import { dayOf, daysUpTo, type Week, weekOf } from "./week.ts";

// A board read is no reason to ask again this soon.
export const AGAIN_AFTER_MS = 10 * 60_000;

export type WeekView =
  // No code host to ask.
  | { state: "none" }
  // Being read for the first time.
  | { state: "reading" }
  | { state: "failed" }
  | ({ state: "read" } & Week);

type Options = {
  host: () => CodeHost | null;
  work: () => WorkView | null;
  changed: () => void;
  now?: () => Date;
};

export class KeptWeek {
  private readonly options: Options;
  private view: WeekView = { state: "reading" };
  // What the kept numbers were read for, and when.
  private asked: { key: string; board: string | null; at: number } | null =
    null;
  private reading = false;

  constructor(options: Options) {
    this.options = options;
  }

  // What is kept, asking again behind it when it is out of date.
  read(): WeekView {
    const host = this.options.host();
    const releases = host?.releases;
    if (!releases?.mergedFrom) return { state: "none" };
    const now = this.options.now?.() ?? new Date();
    if (!this.reading && this.outOfDate(now)) {
      this.reading = true;
      void this.ask(releases, now);
    }
    return this.view;
  }

  // Whether the numbers are to be read again, noting what for.
  private outOfDate(now: Date): boolean {
    const work = this.options.work();
    const key = `${dayOf(now)}|${mergedOn(work)}`;
    const board = work?.read ?? null;
    const stale =
      this.asked?.key !== key ||
      (this.asked.board !== board &&
        now.getTime() - this.asked.at >= AGAIN_AFTER_MS);
    if (stale) this.asked = { key, board, at: now.getTime() };
    return stale;
  }

  private async ask(releases: CodeHost["releases"], now: Date): Promise<void> {
    const before = JSON.stringify(this.view);
    try {
      const [merges, dates] = await Promise.all([
        releases.mergedFrom?.(daysUpTo(now)[0] ?? dayOf(now)) ?? [],
        releases.releaseDates?.() ?? null,
      ]);
      this.view = { state: "read", ...weekOf(merges, dates, now) };
    } catch (error) {
      // Numbers read before stay; without any, the widget says so.
      passedOver("Home's numbers could not be read")(error);
      if (this.view.state !== "read") this.view = { state: "failed" };
    } finally {
      this.reading = false;
      if (JSON.stringify(this.view) !== before) this.options.changed();
    }
  }
}

// The cards whose pull request is merged, as the board shows them: it
// changes when something merges.
const mergedOn = (work: WorkView | null): string =>
  (work?.cards ?? [])
    .filter((card) => card.pullRequestState === "merged" || card.closed)
    .map((card) => card.number)
    .sort((a, b) => a - b)
    .join();

// The Factory's `home` plug: the numbers from the board's code host, the
// page told when they change.
export function weekPlug(
  host: { changed: (what: string) => void },
  work: { hostOrNull: () => CodeHost | null; view: () => WorkView | null },
) {
  const week = new KeptWeek({
    host: () => work.hostOrNull(),
    work: () => work.view(),
    changed: () => {
      host.changed("home");
    },
  });
  return { blocks: () => ({ factory: week.read() }) };
}
