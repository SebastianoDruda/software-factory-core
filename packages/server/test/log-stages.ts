// What log-events.test.ts stages to make some of its events happen.

import { setImmediate } from "node:timers/promises";

import type { Cards } from "../src/cards/cards.ts";
import { toBuild } from "../src/cards/readiness.ts";
import { MergeQueue } from "../src/extensions/factory/builder/merge-queue.ts";

const done = () => Promise.resolve();

// A card held as Kobble's, with nothing sent.
export function heldCard(project: string) {
  return toBuild({ comment: done, move: done } as unknown as Cards, 7, {
    kobble: {
      title: "A check fails when it should pass",
      what: "A check failed.",
      expected: "It passes.",
      sent: null,
      unsent: "off",
      project,
    },
  });
}

export function gitFor() {
  let merged = 0;
  return (args: string[]) => {
    const line = args.join(" ");
    let log: string[] = [];
    if (line.startsWith("rev-list --count --first-parent"))
      log = [merged === 0 ? "2" : "0"];
    else if (line.startsWith("rev-list --count")) log = ["0"];
    else if (line.startsWith("branch")) log = ["main"];
    else if (line.startsWith("merge")) merged += 1;
    return Promise.resolve({ ok: true, log });
  };
}

export async function merges(run: () => Promise<Record<string, never>>) {
  const queue = new MergeQueue({
    file: undefined,
    run: (_job, on) => {
      on.phase("main");
      return run();
    },
    interrupt: () => {},
    onChange: () => {},
  });
  queue.add(3, true);
  await setImmediate();
}
