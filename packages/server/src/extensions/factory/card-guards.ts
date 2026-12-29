// What stands around the routes of an opened card: which of them are off
// while a job is on it, and whether its branch is ready for the merge.

import { dirname } from "node:path";

import type { PullRequests } from "../../code-host.ts";
import type { Route } from "../../http.ts";
import { readRuns, runsFileIn } from "./builder/build-runs.ts";
import { copiesFolder } from "./builder/work-for.ts";
import { branchReady, type Merges, notWhileMerging } from "./merge-routes.ts";
import { notWhileTrying, type OpenLines } from "./open-lines-routes.ts";
import { stoppingWhenDecided } from "./try-it/routes.ts";
import type { TryIts } from "./try-it/run.ts";

// The routes that decide about a card: off while it is merged or its checks
// run; a decision stops a running Try it.
export function guarded(
  routes: Record<string, Route>,
  {
    merges,
    openLines,
    tries,
  }: {
    merges: () => Pick<Merges, "queue">;
    openLines: (() => OpenLines) | undefined;
    tries: TryIts | undefined;
  },
): Record<string, Route> {
  const free = notWhileTrying(
    notWhileMerging(routes, () => merges().queue),
    (number) => openLines?.().queue.has(number) ?? false,
  );
  return tries ? stoppingWhenDecided(free, tries) : free;
}

// Whether a card's branch is ready for the merge: what was last tested of it
// against the base branch.
export function readyFor(factory: string, codeHost: () => PullRequests) {
  return async (number: number) => {
    const project = dirname(factory);
    const base = await codeHost().baseBranch();
    const runs = readRuns(runsFileIn(copiesFolder(project)));
    const tested = runs.findLast((one) => one.card === number)?.kept?.tested;
    return await branchReady(project, base, number, tested);
  };
}
