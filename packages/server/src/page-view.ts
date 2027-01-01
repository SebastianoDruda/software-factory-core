// A card's one page, as the server and the dashboard both know it: what
// whoever tried it wrote, with each line's result read. Kobble
// reads nothing else in it (extensions/factory/builder/page.ts).

// What became of a line, in the order a card shows them.
export const RESULTS = ["failed", "partly", "untried", "works"] as const;
export type Result = (typeof RESULTS)[number];

// The kinds of computer a line may need: a short, fixed list.
export const COMPUTERS = ["mac", "windows", "linux"] as const;
export type ComputerKind = (typeof COMPUTERS)[number];

// Where a line was last tried after the card was handed over, and by whom.
export type Seen = {
  by: "mimic" | "owner";
  computer: string;
  kind: ComputerKind | null;
  // The commit Mimic tried, and whether the branch has moved since.
  commit?: string;
  changed?: true;
};

// A run on what is still open on a card, as the board shows it. `computer`
// names another computer; null: this one.
export type OpenRun = {
  phase: "waiting" | "running";
  count: number;
  computer: string | null;
};

export type PageLine = {
  result: Result;
  // The kind of computer it needs to be tried on, when it needs one.
  needs?: ComputerKind;
  // Only a person can try it: its steps are under it.
  person?: true;
  seen?: Seen;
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

// What the person reads beside the word when a card waits for them: what they
// get from the change, what Mimic would do and why, and a first draft of what
// to change if they send it back. Each may be left out.
export type Told = { gets?: string; advice?: string; change?: string };

// Try it's word as a card shows it; `say`: with "needs you", how it stands in
// a few words ("" when it said nothing). `since`: when it was said.
export type TryWord = { word: Verdict; say: string; since?: string } & Told;
