// The factory's own report to Kobble's feedback board, for a problem with
// Kobble itself that the builder ran into, or that a card about to be built
// turns out to be (decision 0092): sent only while the
// team lets Kobble's problems go by themselves, checked for the team's words
// and secrets like every report (report.ts). Answers where the post is, or
// null when nothing was sent.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { CORE_VERSION } from "@software-factory/core";

import type { CodeHost } from "../code-host.ts";
import { FeedbackBoard } from "./board.ts";
import { type ReportBoard, type ReportInput, report } from "./report.ts";
import { type TeamWords, teamWordsOf } from "./team-words.ts";

export type ToKobble = (input: ReportInput) => Promise<string | null>;

export function kobbleSender(options: {
  board: ReportBoard;
  words: () => TeamWords;
  version: string;
  // The team's switch, read for each report.
  byItself: () => boolean;
}): ToKobble {
  return async (input) => {
    if (!options.byItself()) return null;
    const done = await report(
      options.board,
      options.words(),
      options.version,
      input,
      "the factory",
    );
    return done.url;
  };
}

// Where the team's switch for Kobble's problems is kept: this computer's
// choice (what was found looking back is kept beside it), and the team's.
export const lookingBackFiles = (factory: string) => ({
  file: join(factory, "settings", "retrospectives.json"),
  teamFile: join(factory, "looking-back.json"),
});

function kept(file: string): Record<string, unknown> {
  if (!existsSync(file)) return {};
  try {
    return (JSON.parse(readFileSync(file, "utf8")) ?? {}) as Record<
      string,
      unknown
    >;
  } catch {
    return {};
  }
}

// Whether what is Kobble's own goes to its makers: this computer's choice,
// else the team's; never chosen is off.
export function sendsToKobble(file: string, teamFile: string): boolean {
  const own = kept(file).toKobble;
  if (own === "on" || own === "off") return own === "on";
  return kept(teamFile).sendToKobble === true;
}

// The sender of a project's factory. Kobble's home is looked up only when
// something is sent.
export function senderOf(on: {
  project: string;
  factory: string;
  home: () => { repository: string; host: CodeHost } | null;
}): ToKobble {
  const { file, teamFile } = lookingBackFiles(on.factory);
  return (input) =>
    kobbleSender({
      board: new FeedbackBoard(
        on.home(),
        join(on.factory, "settings", "feedback-sent.json"),
      ),
      words: () => teamWordsOf(on.project, on.factory),
      version: CORE_VERSION,
      byItself: () => sendsToKobble(file, teamFile),
    })(input);
}
