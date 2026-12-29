// The two queues of jobs the owner starts on a card: the merges and Resolves
// (merge-queue.ts) and Run the checks (open-lines-queue.ts). Both take the
// builder's places, so each counts the other's.

import { mergeQueueFor, type MergeWiring } from "./merge-wiring.ts";
import { openLinesQueueFor } from "./open-lines-wiring.ts";

export function sideQueues(
  wiring: Omit<MergeWiring, "trying">,
  // Whether no job may start now.
  blocked: () => boolean,
) {
  const openLines = openLinesQueueFor({
    ...wiring,
    mending: () => merges.mending(),
    blocked,
  });
  const merges = mergeQueueFor({
    ...wiring,
    trying: () => openLines.running(),
  });
  return {
    merges,
    openLines,
    // The cards a job of either is on or waits for.
    numbers: (): number[] => [...merges.numbers(), ...openLines.numbers()],
    // The places their agents take.
    places: (): number => merges.mending() + openLines.running(),
    working: (): boolean => merges.working() || openLines.running() > 0,
    resume: (): void => {
      merges.resume();
      openLines.resume();
    },
    stopWaiting: (): void => {
      merges.stopWaiting();
      openLines.stopWaiting();
    },
    wake: (): void => {
      merges.wake();
      openLines.pump();
    },
  };
}
