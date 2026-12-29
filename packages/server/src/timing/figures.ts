// What a timing's runs say: the middle time of each version, the gain, how
// far the turns spread, and the answer to a promise. A turn is one run of
// each version after the other, so a busy moment hits both.

export type Runs = { before: number[]; card: number[] };

export type Answer = "works" | "failed" | "unclear";

// With no promised figure the promise is "faster": at least this much, in
// percent, since runs of the same code differ by a few percent by chance.
const FASTER = 5;

const middle = (values: number[]): number => {
  const sorted = values.toSorted((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  const upper = sorted[half] ?? 0;
  return sorted.length % 2 ? upper : ((sorted[half - 1] ?? 0) + upper) / 2;
};

// How much less time the card's version took, in percent.
const less = (before: number, card: number): number =>
  before > 0 ? ((before - card) / before) * 100 : 0;

export function figures(runs: Runs) {
  const turns = runs.before.map((ms, turn) => less(ms, runs.card[turn] ?? ms));
  const before = middle(runs.before);
  const card = middle(runs.card);
  return {
    before,
    card,
    gain: less(before, card),
    lowest: Math.min(...turns),
    highest: Math.max(...turns),
  };
}

// Clearly reaches: every turn does. Clearly falls short: none does.
export function answerTo(runs: Runs, promise: number): Answer {
  const { lowest, highest } = figures(runs);
  const reaches = (gain: number) => gain >= (promise || FASTER);
  if (reaches(lowest)) return "works";
  return reaches(highest) ? "unclear" : "failed";
}

const seconds = (ms: number) => `${(ms / 1000).toFixed(2)} s`;
// `|| 0`: a hair slower is "0%", not "-0%".
const percent = (value: number) => `${String(Math.round(value) || 0)}%`;

const SAYS: Record<Answer, string> = {
  works: "clearly reaches it. On the card's page: Works.",
  failed: "clearly falls short. On the card's page: Failed.",
  unclear:
    "the runs spread too much to tell. On the card's page: Partly tried, with these figures; this alone asks nobody.",
};

export function report(
  runs: Runs,
  promise: number,
  versions: { before: string; card: string },
): string {
  const found = figures(runs);
  const line = (name: string, at: string, ms: number, all: number[]) =>
    `  ${name} (${at.slice(0, 7)}): ${seconds(ms)}  (runs: ${all.map(seconds).join(", ")})`;
  const floor = `faster (at least ${percent(FASTER)} less time)`;
  const promised = promise > 0 ? `${percent(promise)} less time` : floor;
  return [
    line("before the card", versions.before, found.before, runs.before),
    line("with the card  ", versions.card, found.card, runs.card),
    `Gain: ${percent(found.gain)} less time (turn by turn: ${percent(found.lowest)} to ${percent(found.highest)}).`,
    `Promised: ${promised}. This ${SAYS[answerTo(runs, promise)]}`,
  ].join("\n");
}
