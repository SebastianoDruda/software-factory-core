// The log as the command and Sprocket read it: the last lines, by project,
// card or time.

import {
  kobbleHome,
  LOG_LIMIT,
  type LogLine,
  plainLine,
  readLog,
} from "@software-factory/core";

export type LogAsk = {
  project?: string;
  card?: string;
  since?: string;
  until?: string;
  lines?: string;
};

const MOST = 1000;
const UNITS: Record<string, number> = { m: 1, h: 60, d: 24 * 60 };

// A moment: as written (2026-12-27, 2026-12-27T14:00), or that long ago
// (30m, 3h, 2d). Undefined for none, null for one that is not a moment.
export function momentOf(
  text: string | undefined,
  now: Date = new Date(),
): string | null | undefined {
  if (!text) return undefined;
  const ago = /^(\d+)([mhd])$/.exec(text);
  if (ago) {
    const minutes = Number(ago[1]) * (UNITS[ago[2] ?? "m"] ?? 1);
    return new Date(now.getTime() - minutes * 60_000).toISOString();
  }
  if (!/^\d{4}-\d\d-\d\d(T\d\d:\d\d(:\d\d)?(\.\d+)?Z?)?$/.test(text))
    return null;
  return text;
}

// The lines asked for, in plain words, or what is wrong with the question.
export function logSaid(
  ask: LogAsk,
  home: string = kobbleHome(),
): { lines: string[] } | { problem: string } {
  const since = momentOf(ask.since);
  const until = momentOf(ask.until);
  if (since === null || until === null)
    return {
      problem: "A time is written as 2026-12-27, 2026-12-27T14:00 or 3h.",
    };
  const card = ask.card ? Number(ask.card.replace(/^#/, "")) : undefined;
  if (card !== undefined && !Number.isInteger(card))
    return { problem: "A card is its number, as 1123." };
  const lines = Number(ask.lines ?? LOG_LIMIT);
  if (!Number.isInteger(lines) || lines < 1)
    return { problem: "The number of lines is a whole number from 1." };
  const found: LogLine[] = readLog(home, {
    project: ask.project,
    card,
    since,
    // A day alone means all of it.
    until: until && until.length === 10 ? `${until}T23:59:59.999Z` : until,
    limit: Math.min(lines, MOST),
  });
  return { lines: found.map(plainLine) };
}
