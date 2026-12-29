// The lines still open on a card's page (partly tried, not tried): which can
// be tried on this computer, how what was seen of them goes onto the page,
// and the card's word after that. Run the checks (open-lines-queue.ts) and the
// owner's own result (open-lines-routes.ts) both go through here. Lines are
// matched by their words; a line not mentioned stays as it was.

import type {
  ComputerKind,
  Page,
  PageLine,
  Result,
  Seen,
  Verdict,
} from "../../../page-view.ts";

export function computerKind(
  platform: NodeJS.Platform = process.platform,
): ComputerKind | null {
  if (platform === "darwin") return "mac";
  if (platform === "win32") return "windows";
  return platform === "linux" ? "linux" : null;
}

export const isOpen = (line: PageLine): boolean =>
  line.result === "partly" || line.result === "untried";

// Whether Mimic may try the line on a computer of this kind. A line only a
// person can try, or one that needs another kind of computer, it may not.
export const canTry = (line: PageLine, kind: ComputerKind | null): boolean =>
  isOpen(line) && !line.person && (!line.needs || line.needs === kind);

// The words of the lines a run tries: all it can, or the one asked for.
export function targetsOf(
  page: Page,
  kind: ComputerKind | null,
  only?: string,
): string[] {
  return page.lines
    .filter((line) => canTry(line, kind))
    .map((line) => line.text)
    .filter((text) => only === undefined || text === only);
}

// What was seen of one line.
export type LineResult = {
  result: Result;
  // What Mimic (or the owner) saw, in Markdown; "": the line's words stay.
  saw: string;
  needs?: ComputerKind;
  person?: boolean;
  seen: Seen;
};

export function applyResults(
  page: Page,
  results: Readonly<Record<string, LineResult>>,
): Page {
  const done = new Set<string>();
  const lines = page.lines.map((line) => {
    const found = results[line.text];
    // Two lines with the same words: the first open one takes the result.
    if (!found || done.has(line.text) || !isOpen(line)) return line;
    done.add(line.text);
    return withResult(line, found);
  });
  return { ...page, lines };
}

function withResult(line: PageLine, found: LineResult): PageLine {
  const needs = found.needs ?? line.needs;
  const person = found.person ?? line.person;
  const still = found.result === "partly" || found.result === "untried";
  return {
    result: found.result,
    text: line.text,
    body: found.saw.trim() || line.body,
    ...(needs && still ? { needs } : {}),
    ...(person && still ? { person: true as const } : {}),
    seen: found.seen,
  };
}

// The card's word after a run or the owner's own result. A broken line is
// never "works". Without a new word the old one stays.
export function wordAfter(
  said: Verdict | null | undefined,
  before: Verdict | null,
  results: Readonly<Record<string, LineResult>>,
  page: Page,
): Verdict | null {
  const failed = Object.values(results).some((one) => one.result === "failed");
  const word = said ?? (failed ? "broken" : before);
  if (word !== "works") return word;
  return page.lines.some((line) => line.result === "failed")
    ? (before ?? "needs you")
    : "works";
}

// The word after the owner's own result: a line that does not work makes the
// card broken; the last open line that does makes it work.
export function wordAfterOwner(
  works: boolean,
  before: Verdict | null,
  page: Page,
): Verdict | null {
  if (!works) return "broken";
  return page.lines.some((line) => isOpen(line) || line.result === "failed")
    ? before
    : "works";
}

const TICKS: Record<Result, string> = {
  works: "x",
  failed: "!",
  partly: "~",
  untried: " ",
};

const indented = (text: string) =>
  text
    .split("\n")
    .map((line) => (line.trim() ? `  ${line}` : ""))
    .join("\n");

// Where a line was seen, in words for the card's thread and the pull request.
export function seenWords(seen: Seen): string {
  if (seen.by === "owner") return `Tried by the owner on ${seen.computer}.`;
  const at = seen.commit ? `, at ${seen.commit}` : "";
  const moved = seen.changed ? " (the code has changed since)" : "";
  return `Tried by Mimic on ${seen.computer}${at}${moved}.`;
}

// The page as Markdown again, for the card's note.
export function pageMarkdown(page: Page): string {
  const lines = page.lines.map((line) => {
    // A line nobody tried says of no place that it was tried there.
    const seen = line.result === "untried" ? undefined : line.seen;
    const under = [line.body, seen ? seenWords(seen) : ""]
      .filter(Boolean)
      .join("\n\n");
    const head = `- [${TICKS[line.result]}] ${line.text}`;
    return under ? `${head}\n\n${indented(under)}` : head;
  });
  return [
    page.title ? `# ${page.title}` : "",
    page.intro,
    lines.join("\n\n"),
    page.after,
  ]
    .filter(Boolean)
    .join("\n\n");
}
