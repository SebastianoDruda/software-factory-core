// `software-factory log`: what Kobble did and why, in the terminal.

import { basename } from "node:path";

import { listProjects } from "@software-factory/core";

import { MISUSED } from "../command-line.ts";
import { type LogAsk, logSaid } from "./view.ts";

const LOG_USAGE = `software-factory log [--project <name>] [--card <n>] [--since <when>] [--until <when>] [--lines <n>]
                                             what Kobble did and why, newest last (when: 2026-12-27 or 3h)`;

// The log names a project by its folder; a person may type the name or id
// Kobble shows for it.
function folderNameOf(typed: string): string {
  const said = typed.toLowerCase();
  const known = listProjects().find(
    (one) => one.id === said || one.name.toLowerCase() === said,
  );
  return known ? basename(known.folder) : typed;
}

function logHere(ask: LogAsk, out: (line: string) => void): number {
  const project = ask.project ? folderNameOf(ask.project) : undefined;
  const said = logSaid({ ...ask, project });
  if ("problem" in said) {
    out(said.problem);
    return MISUSED;
  }
  if (said.lines.length === 0) out("Nothing in the log for that.");
  for (const line of said.lines) out(line);
  return 0;
}

export const LOG_COMMAND = {
  usage: LOG_USAGE,
  options: {
    project: { type: "string" },
    card: { type: "string" },
    since: { type: "string" },
    until: { type: "string" },
    lines: { type: "string" },
  },
  answer: (
    _from: string,
    _rest: string[],
    out: (line: string) => void,
    values: Record<string, string | boolean | undefined>,
  ) => logHere(values, out),
} as const;
