// What the board says about each card in Review, and the newest ones in
// Done, read from its last note that keeps a page: how much is ticked, and
// Try it's word (review-note.ts).

import type { Asking, StuckView } from "../../../api.ts";
import type { Halted } from "../../../halt-view.ts";
import type { OpenRun } from "../../../page-view.ts";
import { type Card, type Cards, isStuck } from "../../../cards/cards.ts";
import { tryingElsewhere } from "./build-status.ts";
import { askingOf, type BoardCard } from "./decide.ts";
import { haltedOf } from "./halt.ts";
import { type Shown, shownOf } from "./review-note.ts";
import type { KeptDetails } from "./snapshot.ts";

export type ReviewSays = Shown & {
  // Another computer's Mimic tries what is open on it.
  openRun?: OpenRun;
};

function reviewMarks(
  board: readonly Pick<BoardCard, "number" | "stage" | "thread" | "statuses">[],
  me: string | undefined,
): Map<number, ReviewSays> {
  const marks = new Map<number, ReviewSays>();
  for (const card of board) {
    if (card.stage !== "review") continue;
    const shown = shownOf(card.thread);
    const there = tryingElsewhere(card.statuses ?? [], me, new Date());
    const openRun = there ? { phase: "running" as const, ...there } : undefined;
    if (shown.proven || shown.verdict || openRun)
      marks.set(card.number, { ...shown, ...(openRun ? { openRun } : {}) });
  }
  return marks;
}

// Done shows its newest cards first and this many of them until asked for
// all (the page's DONE_SHOWN): only these are read, so a long Done column
// costs no more than that.
const DONE_READ = 6;

async function doneMarks(
  listed: Card[],
  read: (card: Card) => Promise<{ comments: { body: string }[] }>,
): Promise<Map<number, ReviewSays>> {
  const newest = listed
    .filter((card) => card.closed || card.stage === "done")
    .sort((a, b) => b.number - a.number)
    .slice(0, DONE_READ);
  const marks = new Map<number, ReviewSays>();
  await Promise.all(
    newest.map(async (card) => {
      // One that cannot be read shows no word, and nothing else stops.
      const detail = await read(card).catch(() => null);
      const shown = detail ? shownOf(detail.comments) : null;
      if (shown?.verdict) marks.set(card.number, shown);
    }),
  );
  return marks;
}

// The cards still read with the builder and the coach both off: those in
// Review and in progress, and the stuck ones, wherever they wait (stuckOf).
export function watchedWhileOff(card: Card): boolean {
  if (card.stage === "review" || card.stage === "doing") return true;
  return isStuck(card.labels) && !card.closed && card.stage !== "done";
}

// What the board still says of the cards in Review with the builder and the
// coach both off: their marks, and their questions (a merge asks one while
// off too). The questions of the other cards stay as they were; a stuck card
// asks in the Stuck list instead.
function inReviewIn(
  listed: Card[],
  board: BoardCard[],
  asking: Asking[],
  me?: string,
): [Map<number, ReviewSays>, Asking[], Halted[]] {
  const review = board.filter((card) => card.stage === "review");
  const others = new Set(
    listed
      .filter(
        (card) =>
          card.stage !== "review" &&
          card.stage !== "done" &&
          !isStuck(card.labels),
      )
      .map((card) => card.number),
  );
  return [
    reviewMarks(review, me),
    [...asking.filter((one) => others.has(one.number)), ...askingOf(review)],
    haltedOf(review),
  ];
}

// The words the board shows: of the cards in Review, and of the newest
// ones in Done.
export class ReviewWords {
  private halts: Halted[] = [];
  private review = new Map<number, ReviewSays>();
  private done = new Map<number, ReviewSays>();

  marks(): Map<number, ReviewSays> {
    return new Map([...this.review, ...this.done]);
  }

  // The cards in Review whose merge stopped and asks nothing.
  // What the owner is told stopped: not a card a job is on, it is being
  // built, nor one being merged.
  stopped(
    stuck: StuckView[],
    jobs: { has: (number: number) => boolean },
    merges: { has: (number: number) => boolean },
  ): { halted: Halted[]; stuck: StuckView[] } {
    return {
      halted: this.halts.filter(
        (one) => !jobs.has(one.number) && !merges.has(one.number),
      ),
      stuck: stuck.filter((one) => !jobs.has(one.number)),
    };
  }

  note(board: BoardCard[], me?: string): void {
    this.review = reviewMarks(board, me);
    this.halts = haltedOf(board);
  }

  // With the builder and the coach off, what the cards in Review say is taken
  // here; the questions that are then known.
  readReview(...args: Parameters<typeof inReviewIn>): Asking[] {
    const [review, asking, stopped] = inReviewIn(...args);
    this.review = review;
    this.halts = stopped;
    return asking;
  }

  async readDone(
    listed: Card[],
    kept: Pick<KeptDetails, "of">,
    { cards, builder }: { cards: Cards; builder?: string },
  ): Promise<void> {
    this.done = await doneMarks(listed, (card) =>
      kept.of(card, cards, builder),
    );
  }
}

// The board was shown before its questions and signs were worked out: when
// the cards that ask changed, or a sign did, the page is told once more.
export function tellIfNew(
  before: Asking[],
  asking: Asking[],
  page: { onChange: () => void },
  signed: boolean,
): void {
  const who = (list: Asking[]) => list.map((one) => one.number).join();
  if (signed || who(before) !== who(asking)) page.onChange();
}
