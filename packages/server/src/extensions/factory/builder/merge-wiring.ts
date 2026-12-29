// The merge queue of a connected board: what a job is given (the card as the
// board reads it, the jobs' own steps), and the board told as it goes.

import { basename, dirname, join } from "node:path";

import type { ActivityView } from "../../../api.ts";
import type { Card, Cards } from "../../../cards/cards.ts";
import type { BoardCard } from "./decide.ts";
import type { Jobs } from "./jobs.ts";
import { hasPlace, type Running } from "./running.ts";
import { type MergeJob, MergeQueue, type MergeRun } from "./merge-queue.ts";
import type { Pause } from "./usage-limit.ts";

// How many of a job's last lines the card's panel shows.
const STEPS = 40;

export type MergeWiring = {
  jobs: Jobs;
  cards: Cards;
  // The listed cards as the rules need them (snapshot.ts).
  snapshot: (listed: Card[]) => Promise<BoardCard[]>;
  onChange: () => void;
  // The builder's jobs and places: a card being mended takes one of them.
  running: ReadonlyMap<number, Running>;
  places?: () => number;
  onActivity?: (activity: ActivityView) => void;
  // The places the runs on open lines take (open-lines-queue.ts).
  trying: () => number;
  onPause: (pause: Pause) => void;
  // The board is read again.
  refresh: () => void;
  now: () => Date;
};

export function mergeQueueFor(wiring: MergeWiring): MergeQueue {
  const { jobs } = wiring;
  const { runs } = jobs.options;
  const queue = new MergeQueue({
    ...(jobs.options.project
      ? { project: basename(jobs.options.project) }
      : {}),
    file: runs ? join(dirname(runs), "merge-jobs.json") : undefined,
    interrupt: (number, why) => {
      jobs.holds.ask(number, why);
    },
    onChange: wiring.onChange,
    now: wiring.now,
    run: async (job, on) => {
      const [card] = await cardsOf(wiring, [job]);
      if (!card) return {};
      try {
        return await jobs.merge(job, card, watched(wiring, [job], on));
      } finally {
        wiring.refresh();
      }
    },
    canMend: (mending) => {
      const at = { ...wiring, mending: mending + wiring.trying() };
      return hasPlace(wiring.running, "build", at);
    },
    mend: async (job, on) => {
      const [card] = await cardsOf(wiring, [job]);
      if (!card) return {};
      try {
        return await jobs.merge(job, card, watched(wiring, [job], on));
      } finally {
        wiring.refresh();
      }
    },
    runGroup: async (group, on) => {
      const found = await cardsOf(wiring, group);
      try {
        return await jobs.mergeGroup(group, found, watched(wiring, group, on));
      } finally {
        wiring.refresh();
      }
    },
  });
  // A build that ends while main moved, or while another merge is in line,
  // merges in that line.
  jobs.handOff = (number, holdsNewestMain) => {
    if (holdsNewestMain && !queue.busy()) return false;
    queue.add(number, true);
    return true;
  };
  return queue;
}

// The jobs' cards as the board reads them, in the jobs' order.
export async function cardsOf(
  wiring: Pick<MergeWiring, "cards" | "snapshot">,
  jobs: { number: number }[],
): Promise<BoardCard[]> {
  const listed = await wiring.cards.list();
  const found = jobs.flatMap(
    (job) => listed.find((card) => card.number === job.number) ?? [],
  );
  return found.length > 0 ? await wiring.snapshot(found) : [];
}

// What a job says goes on each of its cards.
function watched(wiring: MergeWiring, jobs: MergeJob[], on: MergeRun) {
  const steps: string[] = [];
  return {
    ...on,
    onPause: wiring.onPause,
    onActivity: (line: string, only?: number) => {
      steps.push(line);
      for (const { number } of only === undefined ? jobs : [{ number: only }])
        wiring.onActivity?.({
          number,
          activity: line,
          steps: steps.slice(-STEPS),
        });
    },
  };
}
