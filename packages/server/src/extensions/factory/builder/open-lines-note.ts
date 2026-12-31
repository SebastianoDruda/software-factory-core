// The hand-over after a run of the open lines, or after the owner's own
// result: the newest page with what was seen put on it by line, and the card's
// word. It is read as the latest word like any hand-over (review-note.ts), and
// its mark says no code was built.

import type { Told, Verdict } from "../../../page-view.ts";
import {
  applyResults,
  type LineResult,
  pageMarkdown,
  wordAfter,
  wordAfterOwner,
} from "./open-lines.ts";
import type { Ending } from "./open-lines-run.ts";
import { forGitHub } from "./page.ts";
import { markComment } from "./protocol.ts";
import { LOOKED_MARK, pageMark, type Reviewed } from "./review-note.ts";
import { toldOf } from "./told.ts";

// The note's text, or null when there is no page to put anything on.
export function lookedNote(
  before: Reviewed | null,
  job: { results: Record<string, LineResult> },
  ending: Ending,
  computer: string,
): string | null {
  if (!before) return null;
  const page = applyResults(before.page, job.results);
  const said = ending.kind === "done" ? ending.word : null;
  const word = wordAfter(said, before.word, job.results, page);
  const count = Object.keys(job.results).length;
  return noteOf(
    head(ending, count, computer),
    page,
    word,
    saidOf(word, ending, before),
  );
}

export function ownerNote(
  before: Reviewed,
  text: string,
  result: LineResult,
): string {
  const page = applyResults(before.page, { [text]: result });
  const works = result.result === "works";
  const word = wordAfterOwner(works, before.word, page);
  return noteOf(
    `The owner tried a line on ${result.seen.computer}: ${works ? "it works" : "it does not work"}.`,
    page,
    word,
    word === "needs you" ? keptOf(before) : {},
  );
}

// What the person reads beside the word: the run's own, else what stood there.
type SaidToThem = Pick<Reviewed, "say"> & Told;

const keptOf = (before: Reviewed): SaidToThem => ({
  ...(before.say ? { say: before.say } : {}),
  ...toldOf(before),
});

function saidOf(
  word: Verdict | null,
  ending: Ending,
  before: Reviewed,
): SaidToThem {
  if (word !== "needs you") return {};
  return ending.kind === "done" && ending.say
    ? { say: ending.say, ...ending.told }
    : keptOf(before);
}

function head(ending: Ending, count: number, computer: string): string {
  const lines = `${String(count)} ${count === 1 ? "line" : "lines"}`;
  if (ending.kind === "stopped" && count === 0)
    return `Stopped, as you asked, before Mimic had seen a line on ${computer}.`;
  if (ending.kind === "stopped")
    return `Stopped, as you asked: Mimic had tried ${lines} of the open ones on ${computer}.`;
  if (ending.kind === "failed")
    return `Mimic could not finish trying what is open on ${computer} (${ending.why}). It had tried ${lines}; the others stay as they were.`;
  return `Mimic tried what was still open on ${computer}: ${lines} seen. Nothing was built or merged.`;
}

function noteOf(
  first: string,
  page: Reviewed["page"],
  word: Verdict | null,
  said: SaidToThem,
): string {
  const mark = pageMark({ page, word, ...said });
  return markComment(
    [first, forGitHub(pageMarkdown(page)), LOOKED_MARK, mark].join("\n\n"),
    "review-ready",
  );
}
