// What happens when Doodle's turn is over: what it built is committed and
// checked, whether the turn was answered, stopped or failed (what it made
// stays), and Doodle's question goes under its answer.

import { STEP_MARK } from "../../coach/kept-steps.ts";
import type { Talk } from "../../coach/talk.ts";
import type { Asking } from "./asks.ts";
import type { Makers } from "./makers.ts";

export async function turnOver(
  on: {
    maker: Makers | null;
    asking: Asking;
  },
  turn: { id: string; talk: Talk; answered: boolean },
): Promise<void> {
  const { id, talk, answered } = turn;
  const last = talk.messages.findLast((one) => one.from === "coach")?.text;
  await on.maker?.finish(id, {
    // Its step markers are for the chat only: never part of the history, a
    // commit message or what the Expert is told.
    said: (last ?? "").replace(new RegExp(STEP_MARK, "g"), "").trim(),
    problem: talk.problem,
  });
  on.asking.turnEnded(id, answered);
}
