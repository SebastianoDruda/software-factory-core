// What a job does and writes down when its line stops or goes on to the pull
// request (jobs.ts).

import type { BuildRun } from "./build-runs.ts";
import { cardLog } from "./card-log.ts";
import type { Cards } from "../../../cards/cards.ts";
import { Held, heldText } from "./holds.ts";
import {
  markComment,
  type PauseReason,
  readNote,
  reasonOf,
} from "./protocol.ts";
import { TakenOver } from "./owned.ts";
import { type Pause, Paused } from "./usage-limit.ts";

const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

export function endStoppedStep(
  record: BuildRun | null,
  error: unknown,
  caught: unknown,
): void {
  if (error instanceof Held)
    record?.end("stopped", messageOf(caught), "owner-paused");
  else if (error instanceof Paused)
    record?.end("stopped", error.why, "transient");
  else if (error instanceof TakenOver)
    record?.end("stopped", error.message, "interrupted");
  else record?.end("failed", messageOf(caught), "failed");
}

// What stopped the job when it is only a wait: another computer has the card,
// the owner's Pause, or a limit every card waits out. Anything else is thrown
// on.
export async function onlyWaits(
  error: unknown,
  job: {
    onActivity: (line: string) => void;
    onPause: (pause: Pause) => void;
    held: (at: Held["at"]) => Promise<void>;
    comment: (text: string) => Promise<unknown>;
    // The wait already said is written again with its new end.
    renew: (text: string) => Promise<unknown>;
  },
): Promise<{ pause: Pause | null }> {
  if (error instanceof TakenOver) {
    job.onActivity(error.message);
    return { pause: null };
  }
  if (error instanceof Held) {
    await job.held(error.at);
    return { pause: null };
  }
  if (!(error instanceof Paused)) throw error;
  const pause = error.onlyThisCard
    ? null
    : { until: error.until, why: error.why };
  if (pause) job.onPause(pause);
  // Over GitHub's limit the note may not get through: the card carries on all
  // the same once the pause ends (its last note is "started").
  // Said already: the page reads why from the note while its time runs, so a
  // program still missing has the note's time moved on.
  const write = error.quiet ? job.renew : job.comment;
  if (!error.quiet || RENEWED.includes(error.reason))
    await write(error.comment()).catch(() => undefined);
  return { pause };
}

// The waits looked at again and again: their note's time is moved on.
const RENEWED: readonly PauseReason[] = ["tool-missing", "kobble-older"];

export type Waiting = {
  onActivity: (line: string) => void;
  onPause?: (pause: Pause) => void;
};

// A job that only waits (onlyWaits), with what it says on its card.
export async function waitedOn(
  // The project's folder is for the log.
  {
    cards,
    project,
  }: {
    cards: Pick<Cards, "comment" | "keepComment">;
    project?: string;
  },
  number: number,
  error: unknown,
  { onActivity, onPause = () => undefined }: Waiting,
): Promise<{ pause: Pause | null }> {
  if (error instanceof Paused && error.reason === "kobble-older")
    cardLog(project, number).behind(error.why);
  return await onlyWaits(error, {
    onActivity,
    onPause,
    held: async (at) => {
      await cards.comment(number, markComment(heldText(number, at), "held"));
    },
    comment: (text) => cards.comment(number, text),
    renew: async (text) => {
      const same = (body: string) =>
        readNote(body) === "paused" && reasonOf(body) === reasonOf(text);
      await cards.keepComment?.(number, text, same);
    },
  });
}
