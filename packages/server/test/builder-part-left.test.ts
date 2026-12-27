import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { leftOf } from "../src/cards/part-left.ts";
import { withPlan } from "../src/cards/cards.ts";
import { stripMarker } from "../src/extensions/factory/builder/protocol.ts";
import {
  type Kept,
  now,
  pretendClaude,
  project,
  settled,
  setUp,
} from "./builder-stage.ts";
import { STILL_TO_DO } from "./pretend-finish.ts";
import { isBuild, isTry } from "./step-prompts.ts";

// A card with parts still to do stays open: its pull request is "Part of"
// it, and once merged the card waits in the Backlog for the rest.

// A card in To do whose first build leaves `left` still to do.
async function building(number: number, title: string, left: string) {
  const { copy } = await project();
  const kept = new Map<number, Kept>([
    [
      number,
      {
        title,
        stage: "todo",
        body: withPlan(title, "Build all of it."),
        comments: [],
      },
    ],
  ]);
  const rounds = { count: 0 };
  const tried: string[] = [];
  const { claude } = pretendClaude((options) => {
    if (isTry(options.prompt)) {
      tried.push(options.prompt);
      return "Tried.\nSTATUS: done";
    }
    if (!isBuild(options.prompt)) return "Done.\nSTATUS: done";
    rounds.count += 1;
    const file = `PART-${String(rounds.count)}.md`;
    writeFileSync(join(options.cwd, "app", file), "x");
    return rounds.count === 1
      ? `Built a part.\n${STILL_TO_DO}${left}\nSTATUS: done`
      : "Built the rest.\nSTATUS: done";
  });
  const { work, prs } = setUp(kept, claude, copy, [true, true, true, true]);
  work.switch("build", true, "by the test");
  await settled(work);
  const card = kept.get(number);
  assert.ok(card);
  return { work, prs, card, rounds, tried };
}

test("a card with nine parts and one built stays open, and is closed by the pull request that builds the rest", async () => {
  const { work, prs, card, rounds, tried } = await building(
    2,
    "Nine parts",
    "parts 2 to 9",
  );
  const pr = prs.made[0];
  assert.ok(pr);
  assert.match(pr.body, /Still to do: parts 2 to 9\n\nPart of #2\.$/);
  assert.doesNotMatch(pr.body, /Closes/);
  assert.equal(leftOf(card.comments), "parts 2 to 9");
  const note = card.comments.find((c) => leftOf([c]));
  assert.equal(
    stripMarker(note?.body ?? ""),
    "Only part of this card is built, so it stays open. Still to do: parts 2 to 9",
  );
  assert.equal(card.stage, "review");
  // Try it knows, so its page asks for no new card for the rest.
  assert.match(tried[0] ?? "", /## Left for later[\s\S]*parts 2 to 9/);

  // Merged: the card is not Done, it waits in the Backlog.
  pr.state = "MERGED";
  await work.refresh();
  await settled(work);
  assert.equal(card.stage, "backlog");

  // Back in To do, with no word: the rest is built, not taken as done.
  card.stage = "todo";
  await work.refresh();
  await settled(work);
  assert.equal(rounds.count, 2);
  assert.equal(leftOf(card.comments), "");
  assert.match(prs.made.at(-1)?.body ?? "", /Closes #2\.$/);
  const second = prs.made.at(-1);
  assert.ok(second && second !== pr);
  second.state = "MERGED";
  await work.refresh();
  await settled(work);
  assert.equal(card.stage, "done");
});

test("a change on an open pull request that finishes the card rewrites what it closes", async () => {
  const { work, prs, card } = await building(3, "Two parts", "the second");
  card.comments.push({
    author: "owner",
    body: "Do the second too",
    at: now(),
    where: "card",
  });
  card.stage = "todo";
  await work.refresh();
  await settled(work);
  assert.equal(prs.made.length, 1);
  assert.match(prs.made[0]?.body ?? "", /Closes #3\.$/);
  assert.equal(leftOf(card.comments), "");
});
