// A card on which nothing was built must not pass as finished (#1570): a
// question stays final, and `ready` needs something on the branch.

import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import type { Claude, RunOptions } from "@software-factory/core";

import { withPlan } from "../src/cards/cards.ts";
import {
  ownerAsk,
  readNote,
} from "../src/extensions/factory/builder/protocol.ts";
import {
  type Kept,
  now,
  pretendClaude,
  project,
  settled,
  setUp,
} from "./builder-stage.ts";
import { callTool } from "./pretend-finish.ts";

const NOTHING = "I could not do it.\nSTATUS: done";
const REMINDER = "## Nothing is built yet: card #4";

async function built(claude: Claude) {
  const { copy } = await project();
  const card: Kept = {
    title: "Greet",
    stage: "todo",
    body: withPlan("", "The plan."),
    comments: [],
  };
  const staged = setUp(new Map([[4, card]]), claude, copy, []);
  staged.work.switch("build", true, "by the test");
  await settled(staged.work);
  return { card, ...staged };
}

const last = (card: Kept) => card.comments.at(-1)?.body ?? "";

test("ready with nothing built, twice: the card waits with a question, and the answer builds again", async () => {
  let builds = false;
  const { claude, prompts } = pretendClaude((options) => {
    if (builds) writeFileSync(join(options.cwd, "app", "HELLO.md"), "Hello");
    return NOTHING;
  });
  const { card, work, prs, checks } = await built(claude);
  assert.equal(card.stage, "backlog");
  assert.equal(readNote(last(card)), "blocked");
  assert.match(ownerAsk(last(card))?.question ?? "", /^Nothing was built/);
  assert.match(ownerAsk(last(card))?.more ?? "", /I could not do it\./);
  assert.equal(prompts.length, 2);
  assert.ok(prompts[1]?.includes(REMINDER));
  assert.equal(prs.made.length, 0);
  assert.equal(checks.includes("npm test"), false);

  builds = true;
  card.comments.push({
    author: "owner",
    body: "Add a greeting.",
    at: now(),
    where: "card",
  });
  card.stage = "todo";
  await work.refresh();
  await settled(work);
  work.stop();
  assert.ok(prompts[2]?.includes("Add a greeting."));
  assert.equal(card.stage, "review");
  assert.equal(prs.made.length, 1);
});

test("a builder that asks and then says ready: the question stands", async () => {
  let turnedDown: string | null = null;
  let turns = 0;
  const claude: Claude = {
    run: async (options: RunOptions) => {
      turns++;
      // Work on the branch, so only the question holds the card.
      writeFileSync(join(options.cwd, "app", "HALF.md"), "half");
      await callTool(options, "ask", { question: "May I?", kind: "need" });
      turnedDown = await callTool(options, "done", { word: "ready" });
      return { ok: true, text: "" };
    },
  };
  const { card, work, prs } = await built(claude);
  work.stop();
  assert.match(String(turnedDown), /that question stands/);
  assert.equal(turns, 1);
  assert.equal(card.stage, "backlog");
  assert.equal(readNote(last(card)), "blocked");
  assert.equal(ownerAsk(last(card))?.question, "May I?");
  assert.equal(prs.made.length, 0);
});
