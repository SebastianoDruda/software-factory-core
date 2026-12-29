// What log-events.test.ts stages to make some of its events happen.

import { setImmediate } from "node:timers/promises";

import type { Cards } from "../src/cards/cards.ts";
import { toBuild } from "../src/cards/readiness.ts";
import { MergeQueue } from "../src/extensions/factory/builder/merge-queue.ts";
import { OpenLinesQueue } from "../src/extensions/factory/builder/open-lines-queue.ts";
import { pageMark } from "../src/extensions/factory/builder/review-note.ts";
import { openLinesRoutes } from "../src/extensions/factory/open-lines-routes.ts";
import type { Page } from "../src/page-view.ts";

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

// Run the checks on a card: asked, and a run that ends.
export async function checksRun() {
  const queue = new OpenLinesQueue({
    file: undefined,
    run: () => Promise.reject(new Error("the session broke")),
    canStart: () => true,
    interrupt: () => {},
    asked: () => {},
    done: () => {},
    onChange: () => {},
  });
  queue.add(3, ["One"]);
  await setImmediate();
}

// The owner's own result on a line only a person can try.
export async function ownerTried() {
  const line = { result: "untried", text: "One", body: "", person: true };
  const page = { title: null, intro: "", lines: [line], after: "" } as Page;
  const body = `x\n\n${pageMark({ page, word: "needs you" })}\n\n<!-- software-factory:review-ready -->`;
  const card = { stage: "review", comments: [{ body }] };
  const routes = openLinesRoutes(() => ({
    cards: {
      show: () => Promise.resolve(card),
      comment: done,
    } as unknown as Cards,
    openLines: {
      queue: {
        has: () => false,
        add: () => {},
        of: () => null,
        stop: () => {},
      },
      me: "me",
      computer: "This computer",
    },
    merging: () => false,
    take: done,
  }));
  await routes["POST /api/kobble/factory/open-lines/result"]?.(
    { number: 3, line: "One", works: true },
    new URL("https://x/"),
  );
}
