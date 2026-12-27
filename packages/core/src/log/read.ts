// Reading the log back: the last lines, by project, card or time.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { dayFiles, type LogLine, logFolderIn } from "./log.ts";

export type LogFilter = {
  // A project's lines, and Kobble's own (those of no project).
  project?: string;
  card?: number;
  since?: string;
  until?: string;
  run?: string;
  limit?: number;
};

export const LOG_LIMIT = 100;

export function readLog(home: string, filter: LogFilter = {}): LogLine[] {
  const folder = logFolderIn(home);
  const limit = filter.limit ?? LOG_LIMIT;
  const found: LogLine[] = [];
  const days = dayFiles(folder).filter(
    (name) =>
      (!filter.since || name.slice(0, 10) >= filter.since.slice(0, 10)) &&
      (!filter.until || name.slice(0, 10) <= filter.until.slice(0, 10)),
  );
  for (const name of days.toReversed()) {
    const lines = linesIn(join(folder, name)).filter((one) =>
      matches(one, filter),
    );
    found.unshift(...lines);
    if (found.length >= limit) break;
  }
  return found.slice(-limit);
}

function matches(line: LogLine, filter: LogFilter): boolean {
  return (
    (!filter.project || !line.project || line.project === filter.project) &&
    (filter.card === undefined || line.card === filter.card) &&
    (!filter.since || line.at >= filter.since) &&
    (!filter.until || line.at <= filter.until) &&
    (!filter.run || line.run === filter.run)
  );
}

// A half-written last line (the disk was full) is left out.
function linesIn(file: string): LogLine[] {
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    // Tidied away meanwhile.
    return [];
  }
  return text.split("\n").flatMap((one) => {
    if (one.trim() === "") return [];
    try {
      return [JSON.parse(one) as LogLine];
    } catch {
      // Not a whole line.
      return [];
    }
  });
}
