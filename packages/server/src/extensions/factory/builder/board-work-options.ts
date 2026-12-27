// What the board's worker (board-work.ts) is given.

import type { ActivityView } from "../../../api.ts";
import type { Card, Cards } from "../../../cards/cards.ts";
import type { PullRequests } from "../../../code-host.ts";
import type { LocalStep } from "./build-sign.ts";
import type { Jobs } from "./jobs.ts";

// A card written straight into a board's store shows only at the next reading:
// ask for one (POST /api/work/refresh, as `npm run demo:case` does).
export const EVERY_MS = 5 * 60_000;

export type BoardWorkOptions = {
  // The project's name, for the log.
  project?: string;
  cards: Cards;
  pullRequests: PullRequests;
  jobs: Jobs;
  onChange: () => void;
  // A job's line changed: its card's latest step and last steps. Not an
  // onChange, which says the whole state did.
  onActivity?: (activity: ActivityView) => void;
  everyMs?: number;
  now?: () => Date;
  // The issues Kobble waits for "did it work?" about; none without records.
  waiting?: () => ReadonlySet<number>;
  // Cards each lane works on at once (the Builder setting); 1 when not given.
  places?: () => number;
  // The builder on from the start (off when not given); told each switch.
  building?: boolean;
  rememberBuilder?: (on: boolean) => void;
  // This factory's name (claim.ts): cards another factory started are left
  // to it.
  builder?: string;
  // What this factory's own job on a card is doing now (the card's status
  // sign when it is built here); none: it shows no step.
  local?: (number: number) => LocalStep | null;
  // Lets go of the cards that left building here (card-copies.ts), before
  // any new job starts.
  settle?: (cards: Card[], taken: ReadonlySet<number>) => Promise<void>;
};
