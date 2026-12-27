// The pull requests the board's cards have, as last read: each card's
// address (kept once seen, so the card links to it from then on), its state
// (open, draft, merged or closed) and whether an open one clashes with main;
// with them, who builds the cards in In progress (who-builds.ts).

import { branchOf, type Card, type Cards } from "../../../cards/cards.ts";
import type { PullRequest, PullRequests } from "../../../code-host.ts";
import type { BoardCard } from "./decide.ts";
import { type BuiltBy, SeenBuilders } from "./who-builds.ts";

export type PullRequestState = "open" | "draft" | "merged" | "closed";

export class SeenPullRequests {
  private readonly urls = new Map<number, string>();
  private readonly clashing = new Set<number>();
  private readonly states = new Map<number, PullRequestState>();
  private readonly builders = new SeenBuilders();

  note(
    board: BoardCard[],
    factory: { builder?: string; cards: Pick<Cards, "unassign"> } = {
      cards: {},
    },
  ): void {
    this.builders.note(board, factory);
    for (const card of board) {
      if (card.pullRequest) this.keep(card.number, card.pullRequest);
      else this.clashing.delete(card.number);
    }
  }

  // The board does not read the pull request of a card that is done or
  // closed, so one last seen open or draft (merged and moved to Done between
  // two readings) is looked up here until it is neither. One that cannot be
  // looked up now is tried with the next reading.
  async settle(
    listed: Card[],
    pullRequests: Pick<PullRequests, "find">,
  ): Promise<void> {
    const left = listed.filter((card) => {
      const state = this.states.get(card.number);
      return (
        (card.closed || card.stage === "done") &&
        (state === "open" || state === "draft")
      );
    });
    await Promise.all(
      left.map(async ({ number }) => {
        const found = await pullRequests
          .find(branchOf(number))
          // Not logged: it is tried with every reading, so a lost connection
          // would fill the log.
          .catch(() => null);
        if (found) this.keep(number, found);
      }),
    );
  }

  private keep(number: number, pr: PullRequest): void {
    this.urls.set(number, pr.url);
    this.states.set(number, stateOf(pr));
    if (pr.state === "OPEN" && pr.conflicting) this.clashing.add(number);
    else this.clashing.delete(number);
  }

  of(number: number): {
    pullRequest: string | null;
    pullRequestState: PullRequestState | null;
    conflict: boolean;
    builtBy: BuiltBy | null;
  } {
    return {
      ...this.builders.of(number),
      pullRequest: this.urls.get(number) ?? null,
      pullRequestState: this.states.get(number) ?? null,
      conflict: this.clashing.has(number),
    };
  }
}

function stateOf(pr: { state: string; draft: boolean }): PullRequestState {
  if (pr.state === "MERGED") return "merged";
  if (pr.state === "CLOSED") return "closed";
  return pr.draft ? "draft" : "open";
}
