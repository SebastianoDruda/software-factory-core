// The plan sent on Doodle's word: it answers within a few seconds, with the
// card's number when that is known by then, and the hand-off runs on. How it
// goes is on the card in the chat (handing-off.ts), not in Doodle's words.

import type { Board, KobbleStore } from "@software-factory/core";

import { explorationOf, prototypeToHandOff } from "./actions.ts";
import type { HandOffs } from "./handing-off.ts";
import type { HandOffNow } from "./route-makers.ts";

// How long it waits to learn the card's number before it answers.
const NUMBER_WAIT_MS = 4000;

const SAY =
  "The card in the chat says how it goes. Say you're handing it to Bolt now, and nothing about whether it worked.";

// What the state of one handed off already adds.
const NOW: Record<string, string> = {
  question: ", and Bolt needs an answer on it first",
  planned: ", as Planned",
};

export function sending(
  store: () => KobbleStore,
  handOffs: HandOffs,
  handOffNow: HandOffNow,
  unmade: (board: Board) => string[],
  waitMs: number = NUMBER_WAIT_MS,
) {
  const card = (id: string) => {
    const number = store().get("explorations", id)?.partCards?.[0];
    return number ? ` as #${String(number)}` : "";
  };
  // What to answer when it was sent already; null when it can be sent.
  const said = (id: string): string | null => {
    if (handOffs.has(id))
      return `It is on its way to Bolt already${card(id)}. ${SAY}`;
    const one = store().get("explorations", id);
    if (one?.status !== "handed-off") return null;
    const now = NOW[one.handOff?.state ?? "done"] ?? "";
    return `It was handed off already${card(id)}${now}. The card in the chat says so; say nothing more about it.`;
  };
  const off = async (id: string, split: boolean): Promise<string> => {
    const already = said(id);
    if (already) return already;
    // What would refuse it is said to Doodle, not put on the card.
    explorationOf(store(), id);
    prototypeToHandOff(store().board(id), unmade(store().board(id)));
    // How it goes, a failure too, is kept for the card.
    const done = handOffNow(id, { split }).then(
      () => undefined,
      () => undefined,
    );
    let timer: NodeJS.Timeout | undefined;
    const waited = new Promise<void>((resolve) => {
      timer = setTimeout(resolve, waitMs);
    });
    await Promise.race([done, waited]);
    clearTimeout(timer);
    return `On its way to Bolt${card(id)}. ${SAY}`;
  };
  return { said, off };
}
