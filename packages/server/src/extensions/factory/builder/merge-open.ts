// Whether there is still something to merge for a card: not merged already
// (before a restart, say) nor closed meanwhile. The card then goes where a
// merged one goes, or says why nothing was merged.

import { branchOf, type Cards } from "../../../cards/cards.ts";
import { afterMerge, leftOf } from "../../../cards/part-left.ts";
import type { PullRequests } from "../../../code-host.ts";
import type { BoardCard } from "./decide.ts";
import { markComment } from "./protocol.ts";

export async function stillOpen(
  options: { cards: Cards; codeHost: Pick<PullRequests, "find"> },
  { number, thread }: BoardCard,
): Promise<boolean> {
  const pr = await options.codeHost.find(branchOf(number));
  if (pr?.state === "OPEN") return true;
  if (pr?.state === "MERGED")
    await options.cards.move(number, afterMerge(leftOf(thread)));
  else
    await options.cards.comment(
      number,
      markComment(
        "Nothing was merged: the card has no open pull request.",
        "failed",
      ),
    );
  return false;
}
