import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import type { Claude } from "@software-factory/core";

import { withPlan } from "../src/cards/cards.ts";
import { CardControls } from "../src/extensions/factory/builder/card-controls.ts";
import { readNote } from "../src/extensions/factory/builder/protocol.ts";
import { resumedAt } from "../src/extensions/factory/builder/resume-at.ts";
import { FACTORY_LINE } from "../src/extensions/factory/builder/factory-line.ts";
import { type Kept, project, settled, setUp } from "./builder-stage.ts";
import { ownerQuestion } from "./factory-question.ts";
import { pretendClaude } from "./builder-stage.ts";
import { isBuild, isRedTests, isTry } from "./step-prompts.ts";

// A card stopped while Bolt is fixing a red check goes on at that check,
// never at Build again.

const LIMIT = "You've hit your session limit · resets 7:50pm (Europe/Rome)";

test("a card that stopped at a fixing step goes on at its check", () => {
  const at = (stoppedAt: string) =>
    resumedAt(FACTORY_LINE, {
      stoppedAt,
      builtBefore: false,
      passedBefore: [],
      opening: null,
      kept: {},
    });
  assert.equal(at("fix-quick-check"), "quick-check");
  assert.equal(at("fix-checks"), "checks");
  assert.equal(at("check-feature"), "check-feature");
  // Its step comes before Build, so Build runs, as a clash may stop a card
  // the owner asked to change.
  assert.equal(at("resolve-conflicts"), "sync");
});

// A card built, its quick check red (`checks`: each run of it, green once
// used up), and Bolt's first try at fixing it ending as `first` says.
async function stoppedFixing(
  checks: boolean[],
  // null: the owner presses Pause while Bolt fixes.
  first: { ok: boolean; text: string; error?: string } | null,
) {
  const { copy } = await project();
  const kept = new Map<number, Kept>([
    [
      2,
      {
        title: "A greeting",
        stage: "todo",
        body: withPlan("Say hello.", "Add HELLO.md."),
        comments: [],
      },
    ],
  ]);
  const ran: string[] = [];
  const { claude: pretend } = pretendClaude((options) => {
    if (isBuild(options.prompt))
      writeFileSync(join(options.cwd, "app", "HELLO.md"), "Hello");
    return "Done.\nSTATUS: done";
  });
  let fixes = 0;
  let pause: (() => unknown) | null = null;
  const claude: Claude = {
    run: (options) => {
      if (isBuild(options.prompt)) ran.push("build");
      if (isTry(options.prompt)) ran.push("try");
      if (isRedTests(options.prompt)) {
        ran.push("fix");
        if (++fixes === 1 && first) return Promise.resolve(first);
        if (fixes === 1) pause?.();
      }
      return pretend.run(options);
    },
  };
  const stage = setUp(kept, claude, copy, checks);
  pause = () => stage.jobs.holds.ask(2, "Paused");
  stage.work.switch("build", true, "by the test");
  await settled(stage.work);
  const card = kept.get(2);
  assert.ok(card);
  return { ...stage, card, ran };
}

const limited = { ok: false, text: "", error: LIMIT };

async function carryOn(stage: Awaited<ReturnType<typeof stoppedFixing>>) {
  assert.equal(readNote(stage.card.comments.at(-1)?.body ?? ""), "paused");
  const controls = new CardControls(
    stage.board.cards,
    stage.jobs.holds,
    stage.work,
  );
  await controls.carryOn(2);
  await settled(stage.work);
}

test("after Claude's usage limit while fixing, the check runs again and Bolt goes on", async () => {
  const stage = await stoppedFixing([false, false], limited);
  await carryOn(stage);
  assert.deepEqual(stage.ran.slice(0, 4), ["build", "fix", "fix", "try"]);
  assert.equal(stage.checks.filter((one) => one === "npm test").length, 3);
});

test("a check green after the pause goes straight on to Mimic", async () => {
  const stage = await stoppedFixing([false], limited);
  await carryOn(stage);
  assert.deepEqual(stage.ran.slice(0, 3), ["build", "fix", "try"]);
});

test("an answer to a question asked while fixing goes on at the check", async () => {
  const stage = await stoppedFixing([false], {
    ok: true,
    text: ownerQuestion("Which colour?"),
  });
  assert.equal(stage.card.stage, "backlog");
  stage.card.comments.push({
    author: "owner",
    body: "Blue",
    at: "2026-01-01T01:00:00Z",
    where: "card",
  });
  stage.card.stage = "todo";
  await stage.work.refresh();
  await settled(stage.work);
  assert.deepEqual(stage.ran.slice(0, 3), ["build", "fix", "try"]);
});

test("the owner's Pause while fixing, then Resume, goes on at the check", async () => {
  const stage = await stoppedFixing([false], null);
  await new CardControls(
    stage.board.cards,
    stage.jobs.holds,
    stage.work,
  ).resume(2);
  await settled(stage.work);
  assert.deepEqual(stage.ran.slice(0, 3), ["build", "fix", "try"]);
});
