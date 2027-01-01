import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { markComment } from "../src/extensions/factory/builder/protocol.ts";
import {
  pageMark,
  reviewedIn,
} from "../src/extensions/factory/builder/review-note.ts";
import { readPage } from "../src/extensions/factory/builder/page.ts";
import {
  type ProvenTools,
  whyNotMerged,
} from "../src/extensions/factory/builder/proven-step.ts";
import type { Verdict } from "../src/page-view.ts";
import { now, project, settled, setUp } from "./builder-stage.ts";
import { linesOf, notProven, proven, type Seen } from "./check-stage.ts";
import { aCard, checksThat, merging, writesHello } from "./merge-stage.ts";
import { DECIDE, found } from "./pretend-finish.ts";
import { isTry } from "./step-prompts.ts";

// Try it's word decides whether a card is merged by itself, not the number of
// ticks: only a page with nothing ticked, or none at all, keeps it back.

async function built(answer: string, auto = true) {
  const { copy, folder } = await project();
  const kept = aCard();
  const { claude } = writesHello((prompt) => (isTry(prompt) ? answer : null));
  const host = merging(folder);
  const { work } = setUp(kept, claude, copy, [], 1, {
    codeHost: host.codeHost,
    mergeOnGreen: () => auto,
    shell: checksThat(),
  });
  work.switch("build", true, "by the test");
  await settled(work);
  const card = kept.get(2);
  assert.ok(card);
  return { card, last: card.comments.at(-1)?.body ?? "", work, host, kept };
}

const TICKED = [proven("It greets.")];
const OPEN = [proven("It greets."), notProven("It greets a phone.", "None.")];
const NONE = [notProven("It greets.", "No way to see it.")];

// The rule itself, asked without building a card.
async function mayMerge(word: Verdict, lines: Seen[]): Promise<boolean> {
  const copy = mkdtempSync(join(tmpdir(), "word-"));
  mkdirSync(join(copy, "factory", "runs"), { recursive: true });
  writeFileSync(
    join(copy, "factory", "runs", "issue-2.md"),
    linesOf({ promises: lines }),
  );
  const why = await whyNotMerged({
    card: { number: 2, thread: [] },
    at: { build: () => Promise.resolve({ path: copy }) },
    word: () => word,
    mergeOnGreen: () => true,
  } as unknown as ProvenTools);
  return why === null;
}

test("with Auto-merge on, only a card that works and has a ticked line is merged", async () => {
  const pages: [string, Seen[], boolean][] = [
    ["every line ticked", TICKED, true],
    ["a line open", OPEN, true],
    ["nothing ticked", NONE, false],
    ["no lines at all", [], false],
  ];
  for (const [name, lines, merged] of pages) {
    assert.equal(await mayMerge("works", lines), merged, `works, ${name}`);
    assert.ok(!(await mayMerge("needs you", lines)), `needs you, ${name}`);
    assert.ok(!(await mayMerge("broken", lines)), `broken, ${name}`);
  }
});

test("a card that works with a line open is merged by itself", async () => {
  const { card } = await built(found({ promises: OPEN }));
  assert.equal(card.stage, "done");
});

test("needs you: the card keeps the sentence for the person", async () => {
  const said = `${DECIDE}Decide whether old orders are deleted.`;
  const answer = found({ promises: TICKED }, "needs-you");
  const { card, last } = await built(`${said}\n${answer}`);
  assert.match(last, /Needs you, all 1 tried\. Decide whether old orders/);
  assert.equal(
    reviewedIn(card.comments)?.say,
    "Decide whether old orders are deleted.",
  );
});

test("works with Auto-merge off: Review, with what was tried", async () => {
  const { card, last } = await built(found({ promises: OPEN }), false);
  assert.equal(card.stage, "review");
  assert.match(last, /Works, 1 not tried\. Auto-merge is off/);
});

test("a card that waits in Review already stays there: nothing is merged after the fact", async () => {
  const { card, work, host } = await built(found({ promises: OPEN }), false);
  // As a card that an older Kobble left waiting for its open line.
  card.comments.push({
    author: "factory",
    body: markComment(
      `1 of 2 not proven.\n\n${pageMark({ page: readPage("- [x] A\n- [ ] B"), word: "works" })}`,
      "review-ready",
    ),
    at: now(),
    where: "card",
  });
  await work.refresh();
  await settled(work);
  assert.equal(card.stage, "review");
  assert.equal(host.prs.made[0]?.state, "OPEN");
});
