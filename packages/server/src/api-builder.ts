// What the builder is doing, as the page reads it (part of api.ts).

// What the builder is doing: on or off, the card it works on, its last
// step, and what went wrong last.
// A card the builder is on: what kind of work, and its latest step.
export type Working = {
  number: number;
  title: string;
  what: string;
  activity: string | null;
  // Everything it did on the card so far (its last steps), oldest first.
  steps: string[];
  // The card is on the step that tries it: Mimic is at work, not Bolt.
  trying?: boolean;
};

// A card's latest step and its last steps, sent on their own while a job
// runs (the stream's `activity` event), so the page need not read the whole
// state again for each line.
export type ActivityView = {
  number: number;
  activity: string | null;
  steps: string[];
};

export type BuilderView = {
  on: boolean;
  working: Working | null;
  // The other cards it works on at the same time (cards at once).
  also: Working[];
  activity: string | null;
  // Its last steps on that card, oldest first.
  steps: string[];
  problem: string | null;
  // While a new Kobble waits for the jobs under way and no new card starts:
  // the cards it waits for (the jobs under way) and the ones that start
  // after it, in order. None when jobs start as usual.
  hold?: { waitsFor: number[]; next: number[] } | null;
};
