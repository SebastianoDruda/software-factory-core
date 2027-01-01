// What a card in Review or Done says, read back from its last note: the
// card's page as it was (its results read), and the word Try it ended with. It
// rides on the note as a hidden block, so a card shows it on every computer.
// A note from before pages holds a proof list or lines not proven: they are
// read as lines that work or were not tried.

import type { Message } from "../../../code-host.ts";
import type {
  Page,
  PageLine,
  Proven,
  Told,
  TryWord,
  Verdict,
} from "../../../page-view.ts";
import {
  BROWSER_ONLY,
  COMPUTERS,
  RESULTS,
  VERDICTS,
} from "../../../page-view.ts";
import type { Seen } from "../../../page-view.ts";
import { LEFT_MARKS } from "../../../cards/part-left.ts";
import { provenOf } from "./page.ts";
import { readNote } from "./protocol.ts";
import { toldOf } from "./told.ts";

export type Reviewed = {
  page: Page;
  word: Verdict | null;
  // With "needs you": what the person should decide or look at.
  say?: string;
} & Told;

type Thread = readonly (Pick<Message, "body"> & Partial<Pick<Message, "at">>)[];

const PAGE = /<!-- software-factory:page (\S+) -->/;
const PROOF = /<!-- software-factory:proof (\S+) -->/;
const NOT_PROVEN = /<!-- software-factory:not-proven (\S+) -->/;
// Every hidden mark of a review note, past and present.
const MARKS =
  /<!-- software-factory:(?:page|proof|not-proven|not-checked|learned|answer) \S+ -->|<!-- software-factory:looked -->/g;

// A hand-over that adds what was tried on an open line after the card was
// built (open-lines-note.ts): read as the latest word like any other, but it
// is no build.
export const LOOKED_MARK = "<!-- software-factory:looked -->";
export const isLooked = (body: string): boolean => body.includes(LOOKED_MARK);

export const withoutReviewMarks = (text: string) =>
  text.replace(MARKS, "").replace(LEFT_MARKS, "");

export function pageMark({ page, ...said }: Reviewed): string {
  // `ok` too: an older Kobble, on another computer, reads only that.
  const lines = page.lines.map((one) => ({
    ...one,
    ok: one.result === "works",
  }));
  const kept = { page: { ...page, lines }, ...said };
  return `<!-- software-factory:page ${encodeURIComponent(JSON.stringify(kept))} -->`;
}

// What a mark holds; nothing when it is missing or damaged.
function marked(mark: RegExp, body: string): unknown {
  const found = mark.exec(body)?.[1];
  try {
    return found ? JSON.parse(decodeURIComponent(found)) : null;
  } catch {
    return null;
  }
}

const text = (value: unknown) => (typeof value === "string" ? value : "");
const listOf = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value)
    ? value.filter(
        (one): one is Record<string, unknown> =>
          typeof one === "object" && one !== null,
      )
    : [];

// A note from before the four results says only `ok`.
function lineOf(one: Record<string, unknown>): PageLine {
  const result =
    RESULTS.find((known) => known === one.result) ??
    (one.ok === true ? "works" : "untried");
  const needs = COMPUTERS.find((known) => known === one.needs);
  const seen = seenOf(one.seen);
  return {
    result,
    text: text(one.text),
    body: text(one.body),
    ...(needs ? { needs } : {}),
    ...(one.person === true ? { person: true as const } : {}),
    ...(seen ? { seen } : {}),
  };
}

function seenOf(value: unknown): Seen | null {
  if (typeof value !== "object" || value === null) return null;
  const one = value as Record<string, unknown>;
  if (one.by !== "mimic" && one.by !== "owner") return null;
  return {
    by: one.by,
    computer: text(one.computer),
    kind: COMPUTERS.find((known) => known === one.kind) ?? null,
    ...(text(one.commit) ? { commit: text(one.commit) } : {}),
    ...(one.changed === true ? { changed: true as const } : {}),
  };
}

function browserOnlyOf(value: unknown): Pick<Page, "browserOnly"> {
  const found = BROWSER_ONLY.find((one) => one === value);
  return found ? { browserOnly: found } : {};
}

function read(value: unknown): Reviewed | null {
  const found = value as {
    page?: Record<string, unknown>;
    word?: unknown;
    say?: unknown;
  } | null;
  if (!found?.page) return null;
  const { page } = found;
  return {
    page: {
      title: text(page.title) || null,
      intro: text(page.intro),
      lines: listOf(page.lines).map(lineOf),
      after: text(page.after),
      ...browserOnlyOf(page.browserOnly),
    },
    word: VERDICTS.find((one) => one === found.word) ?? null,
    ...(text(found.say) ? { say: text(found.say) } : {}),
    ...toldOf(found),
  };
}

// A line of an old proof list: why, how to try it and its pictures under it.
function oldLine(one: Record<string, unknown>): PageLine {
  const shots = listOf(one.screenshots).map(
    (shot) => `![${text(shot.name)}](${text(shot.url)})`,
  );
  return {
    result: one.verdict === "proven" ? "works" : "untried",
    text: text(one.promise),
    body: [text(one.why), text(one.tryIt), ...shots]
      .filter(Boolean)
      .join("\n\n"),
  };
}

function oldPage(body: string): Reviewed | null {
  const proof = marked(PROOF, body) as { promises?: unknown } | null;
  const lines = proof
    ? listOf(proof.promises).map(oldLine)
    : ((marked(NOT_PROVEN, body) as unknown[] | null) ?? []).map((one) => ({
        result: "untried" as const,
        text: text(one),
        body: "",
      }));
  if (lines.length === 0) return null;
  return { page: { title: null, intro: "", lines, after: "" }, word: null };
}

export function reviewedOf(body: string): Reviewed | null {
  return read(marked(PAGE, body)) ?? oldPage(body);
}

// The last note that keeps a page: ready for review, or merged.
const noteIn = (thread: Thread) =>
  thread.findLast((m) => {
    const kind = readNote(m.body);
    return kind === "review-ready" || (kind === "merged" && PAGE.test(m.body));
  });

export function reviewedIn(thread: Thread): Reviewed | null {
  const note = noteIn(thread);
  return note ? reviewedOf(note.body) : null;
}

// What a card shows of its last note: what its page proves, and
// Try it's word with its sentence.
export type Shown = { proven: Proven | null; verdict: TryWord | null };

export function shownOf(thread: Thread): Shown {
  const note = noteIn(thread);
  const reviewed = note ? reviewedOf(note.body) : null;
  return {
    proven: provenOf(reviewed?.page ?? null),
    verdict: reviewed?.word
      ? {
          word: reviewed.word,
          say: reviewed.say ?? "",
          ...toldOf(reviewed),
          ...(note?.at ? { since: note.at } : {}),
        }
      : null,
  };
}

// What was tried on open lines since the card was built, put onto the page of
// its branch (which does not hold it): for the lines still open there, the
// result, words and place of the run. Nothing once the card was built again.
export function withRunResults(
  page: Page,
  thread: Thread,
): { page: Page; word: Verdict | null } {
  const at = thread.findLastIndex(
    (m) => readNote(m.body) === "review-ready" && isLooked(m.body),
  );
  const builtSince = thread
    .slice(at + 1)
    .some((m) => readNote(m.body) === "started");
  const looked =
    at < 0 || builtSince ? null : reviewedOf(thread[at]?.body ?? "");
  if (!looked) return { page, word: null };
  const lines = page.lines.map((line) => {
    if (line.result !== "partly" && line.result !== "untried") return line;
    const found = looked.page.lines.find(
      (one) => one.text === line.text && one.seen,
    );
    return found ?? line;
  });
  return { page: { ...page, lines }, word: looked.word };
}
