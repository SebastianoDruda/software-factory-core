// Where a card's merge or Resolve is, as the board says it (merge-queue.ts).

export type MergePhase =
  "waiting" | "main" | "settling" | "tests" | "fixing" | "host" | "merging";

export type Merging = {
  phase: MergePhase;
  // The files being settled.
  files?: number;
  // Waiting to try a download again.
  download?: boolean;
  // Waiting until Kobble is updated: the project is on a newer one.
  behind?: boolean;
  // Red, and waiting for a place of Bolt's (or for Claude's limit).
  queued?: boolean;
  // The card it waits for.
  after?: number;
  // The cards it is tested with now, and those it was red with: it goes alone.
  with?: number[];
  redWith?: number[];
  // Resolve: nothing is merged.
  resolve: boolean;
};
