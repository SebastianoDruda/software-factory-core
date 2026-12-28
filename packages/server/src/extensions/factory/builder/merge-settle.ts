// Before a group is tested (merge-group.ts), a card that clashes with main is
// settled on its own branch: the merge line up to the clash, then a push.

import type { FlowLine } from "@software-factory/core";

import { publishBranch } from "./branches.ts";
import type { BoardCard } from "./decide.ts";
import type { LineTools } from "./line-tools.ts";
import type { MergeJob } from "./merge-queue.ts";
import type { MergeWatch } from "./merge-run.ts";
import type { RunStep } from "./walk.ts";

const SETTLING = new Set(["sync", "resolve-conflicts"]);

export const settling = (flow: FlowLine): FlowLine => ({
  line: flow.line.filter((step) => SETTLING.has(step.id)),
  fixers: flow.fixers.filter((one) => SETTLING.has(one.id)),
});

// The settled branch pushed for its group to take in; false when it did not
// go, which `refusedBy` says on the card.
export async function pushed(
  at: LineTools["at"],
  card: BoardCard,
  refusedBy: (why: string) => Promise<void>,
): Promise<boolean> {
  const refused = await publishBranch((await at.build()).path, card);
  if (refused === null) return true;
  await refusedBy(refused);
  return false;
}

// Fixing red tests takes an agent minutes: while other cards wait, they go
// first, once.
export function lettingOthersGo(job: MergeJob, on: MergeWatch, step: RunStep) {
  let later = false;
  const run: RunStep = async (one, input) => {
    if (one.id !== "fix-checks" || job.later || !on.othersWait?.())
      return await step(one, input);
    later = true;
    on.onActivity("Red: the others go first, then Bolt fixes it");
    return { kind: "left" };
  };
  return { run, gaveWay: () => later };
}
