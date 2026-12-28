// The Factory's numbers for Home: what was merged, released and fixed, and
// how long a card took, per day for the last two weeks, in this computer's
// own time zone. Worked out from the code host's merged pull requests and
// releases; version bumps and Kobble's own upgrades are not counted.

import { typeOf } from "../../cards/cards.ts";
import type { DatedMerge } from "../../code-host.ts";

// How many days are worked out, today the last.
export const DAYS = 14;
const WEEK = 7;
// The last merges Home lists.
const RECENT = 4;

export type Day = {
  // YYYY-MM-DD.
  date: string;
  merged: number;
  // None where the code host makes no releases.
  versions: number | null;
  bugs: number;
  // The median time from a card's creation to its merge, in minutes; none
  // on a day without one.
  minutes: number | null;
};

export type Week = {
  days: Day[];
  // The same four for the last seven days together.
  week: Omit<Day, "date">;
  recent: { title: string; url: string; number: number | null; at: string }[];
};

const two = (n: number) => String(n).padStart(2, "0");
export const dayOf = (at: Date): string =>
  `${String(at.getFullYear())}-${two(at.getMonth() + 1)}-${two(at.getDate())}`;

// The last `DAYS` days, oldest first. Stepped by the calendar, so a day
// with a clock change is still one day.
export function daysUpTo(now: Date): string[] {
  return Array.from({ length: DAYS }, (_, at) =>
    dayOf(
      new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - DAYS + 1 + at,
      ),
    ),
  );
}

// A version raised for a release, or Kobble's own upgrade: the factory's
// bookkeeping, not work it produced.
const counted = (one: DatedMerge) =>
  !/^(version-|kobble\/upgrade-)/.test(one.branch);

function median(values: number[]): number | null {
  const sorted = [...values].sort((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  const upper = sorted[half];
  if (upper === undefined) return null;
  const lower = sorted.length % 2 ? upper : (sorted[half - 1] ?? upper);
  return (lower + upper) / 2;
}

function totalsOf(
  merges: DatedMerge[],
  releases: string[] | null,
  days: ReadonlySet<string>,
): Omit<Day, "date"> {
  const on = (at: string) => days.has(dayOf(new Date(at)));
  const mine = merges.filter((one) => on(one.mergedAt));
  const took = mine.flatMap((one) =>
    one.card
      ? [(Date.parse(one.mergedAt) - Date.parse(one.card.createdAt)) / 60_000]
      : [],
  );
  const minutes = median(took.filter((n) => n >= 0));
  return {
    merged: mine.length,
    versions: releases ? releases.filter(on).length : null,
    // A card merged in two pull requests is one bug fixed.
    bugs: new Set(
      mine
        .filter((one) => typeOf(one.labels) === "bug")
        .map((one) => one.card?.number ?? one.url),
    ).size,
    minutes: minutes === null ? null : Math.round(minutes),
  };
}

export function weekOf(
  all: DatedMerge[],
  releases: string[] | null,
  now: Date,
): Week {
  const merges = all.filter(counted);
  const dates = daysUpTo(now);
  return {
    days: dates.map((date) => ({
      date,
      ...totalsOf(merges, releases, new Set([date])),
    })),
    week: totalsOf(merges, releases, new Set(dates.slice(-WEEK))),
    recent: [...merges]
      .sort((a, b) => Date.parse(b.mergedAt) - Date.parse(a.mergedAt))
      .slice(0, RECENT)
      .map((one) => ({
        title: one.title,
        url: one.url,
        number: one.card?.number ?? null,
        at: one.mergedAt,
      })),
  };
}
