// `software-factory log`: what Kobble did and why, in the terminal.

import { MISUSED } from "../command-line.ts";
import { type LogAsk, logSaid } from "./view.ts";

const LOG_USAGE = `software-factory log [--project <name>] [--card <n>] [--since <when>] [--until <when>] [--lines <n>]
                                             what Kobble did and why, newest last (when: 2026-12-27 or 3h)`;

function logHere(ask: LogAsk, out: (line: string) => void): number {
  const said = logSaid(ask);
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
