// A card's one page, as the server and the dashboard both know it: what
// whoever tried it wrote, with each line's result read. Kobble
// reads nothing else in it (extensions/factory/builder/page.ts).

// What became of a line, in the order a card shows them.
export const RESULTS = ["failed", "partly", "untried", "works"] as const;
export type Result = (typeof RESULTS)[number];

export type PageLine = {
  result: Result;
  // The words of the line.
  text: string;
  // What is written under it, in Markdown: shown when it is opened.
  body: string;
};

// Why a phone app was tried in the browser only.
export const BROWSER_ONLY = [
  "setup",
  "memory",
  "own-build",
  "busy",
  "start",
  "crashed",
  "app",
  "read",
  "late",
] as const;
export type BrowserOnly = (typeof BROWSER_ONLY)[number];

export type Page = {
  // The first heading, without its mark; none when it has none.
  title: string | null;
  // What comes before the first line, in Markdown.
  intro: string;
  lines: PageLine[];
  // What comes after the lines, in Markdown.
  after: string;
  // Said when a phone app was tried without a simulator.
  browserOnly?: BrowserOnly;
};

// What a page proves: how many lines it has, and the ones that don't work,
// by their words, under their result.
export type Proven = {
  total: number;
} & Record<Exclude<Result, "works">, string[]>;

// The word Try it ends with.
export const VERDICTS = ["works", "broken", "needs you"] as const;
export type Verdict = (typeof VERDICTS)[number];

// Try it's word as a card shows it; `say`: with "needs you", what the person
// should decide or look at ("" when it said nothing).
export type TryWord = { word: Verdict; say: string };
