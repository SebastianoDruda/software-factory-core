// One job of the board's, run to its end: its steps told as they come, a
// pause kept for the whole board, and the board read again as the card moves.

import { messageOf } from "./message-of.ts";
import type { BoardWorkOptions } from "./board-work-options.ts";
import { addStep, type Running, startJob } from "./running.ts";
import type { BoardCard, Job } from "./decide.ts";
import type { SharedWait } from "./usage-limit.ts";

export function runJob(
  {
    options,
    running,
    again,
    wait,
    failed,
    ended,
  }: {
    options: BoardWorkOptions;
    running: Map<number, Running>;
    again: () => void;
    wait: SharedWait;
    failed: (problem: string) => void;
    ended: (number: number) => void;
  },
  job: Job,
  card: BoardCard,
): void {
  const started = startJob(running, job, card.title);
  options.onChange();
  void options.jobs
    .run(
      card,
      (line) => {
        // Only this card's line changed: sent on its own, not as the whole
        // state.
        options.onActivity?.(addStep(started.running, line));
      },
      {
        // Set at once, before the card's note goes: a reading meanwhile
        // starts no other card that could not run either.
        onPause: (pause) => {
          wait.set(pause, again);
        },
        // The card may have moved (taking it) and no event of a board on
        // this computer says so: it is read again at each step.
        onStep: started.stepped(again),
      },
    )
    .catch((error: unknown) => {
      failed(`#${String(job.number)}: ${messageOf(error)}`);
    })
    .finally(() => {
      running.delete(job.number);
      ended(job.number);
      options.onChange();
      again();
    });
}
