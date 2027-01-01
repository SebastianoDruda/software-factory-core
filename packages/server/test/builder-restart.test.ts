import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { run } from "@software-factory/core";

import { withPlan } from "../src/cards/cards.ts";
import { noticedComment } from "../src/cards/noticed.ts";
import { cardCopyName } from "../src/extensions/factory/builder/card-folders.ts";
import {
  BuildRun,
  readRuns,
} from "../src/extensions/factory/builder/build-runs.ts";
import {
  closedByAStart,
  type Kept,
  now,
  pretendClaude,
  project,
  settled,
  setUp,
} from "./builder-stage.ts";
import { proven } from "./check-stage.ts";
import { aCard } from "./merge-stage.ts";
import { found } from "./pretend-finish.ts";
import { isBuild, isTry } from "./step-prompts.ts";
import { walk } from "./walk-stage.ts";

// A job the factory closed on (a restart) is walked again by the next job;
// what passed then and was not built on since is not done twice.

test("after a restart, a feature check that passed is not run again when nothing was built since", async () => {
  assert.equal(await checksAfterRestart(false), 0);
  // Implement built something in this job: the check runs again.
  assert.equal(await checksAfterRestart(true), 1);
});

// How many feature checks a job runs on a card whose last job the factory
// closed on after its check passed; Implement builds in it or not.
async function checksAfterRestart(builds: boolean): Promise<number> {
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
  // Work the closed job left on the branch: with none, `ready` is not
  // believed (nothing-built.ts).
  const left = await copy(cardCopyName(2));
  await left.prepareSharedBranch("factory/issue-2");
  writeFileSync(join(left.path, "EARLIER.md"), "earlier");
  for (const args of [
    ["add", "."],
    ["commit", "-m", "Earlier work"],
    ["push", "origin", "factory/issue-2"],
  ])
    await run("git", ["-C", left.path, ...args]);
  const { claude, prompts } = pretendClaude((options) => {
    if (isBuild(options.prompt) && builds)
      writeFileSync(join(options.cwd, "app", "HELLO.md"), "Hello");
    return "Done.\nSTATUS: done";
  });
  const { work, runs } = setUp(kept, claude, copy, [true]);
  const cut = new BuildRun(runs, 2, () => new Date(0));
  for (const step of [
    "take",
    "sync",
    "implement",
    "refactor",
    "check-feature",
  ]) {
    cut.begin(step);
    cut.end("passed", null);
  }
  // What the closed job's check found, on the code as it is.
  const tried = { at: "0".repeat(40), stale: false };
  cut.keep({ tried, word: "works" });
  work.switch("build", true, "by the test");
  await settled(work);
  const last = readRuns(runs)
    .filter((one) => one.card === 2)
    .at(-1);
  assert.ok(last?.steps.some((one) => one.step === "check-feature"));
  return prompts.filter((p) => isTry(p)).length;
}

// The factory closed right after `last`: the run is cut there, then taken up.
async function closedAfter(last: string, forgetTried = false) {
  const { order, runs, work, kept } = await walk({ merges: false });
  const file = JSON.parse(readFileSync(runs, "utf8")) as {
    runs: {
      ended: string | null;
      steps: { step: string }[];
      kept: Record<string, unknown>;
    }[];
  };
  const cut = file.runs.at(-1);
  assert.ok(cut);
  cut.ended = null;
  cut.steps = cut.steps.slice(
    0,
    cut.steps.findIndex((one) => one.step === last) + 1,
  );
  // Undefined is left out of the file.
  if (forgetTried) cut.kept.tried = undefined;
  writeFileSync(runs, JSON.stringify(file));
  closedByAStart(runs);
  const card = kept.get(2);
  assert.ok(card);
  card.stage = "todo";
  const before = order.length;
  work.switch("build", false, "by the test");
  work.switch("build", true, "by the test");
  await settled(work);
  return order.slice(before);
}

test("closed while the feature was tried: only that goes on", async () => {
  assert.deepEqual(await closedAfter("quick-check", true), ["try"]);
});

test("closed after Try it: neither the tests nor Try it run again", async () => {
  assert.deepEqual(await closedAfter("check-feature"), []);
});

// A card built and checked, whose run is then as a restart leaves it during
// `step`; what the next job builds and checks.
async function cutOffDuring(
  step: "implement" | "check-feature",
  since: { waited?: boolean; wrote?: string } = {},
) {
  const world = await walk({ merges: false });
  const file = JSON.parse(readFileSync(world.runs, "utf8")) as {
    runs: {
      ended: string | null;
      steps: { step: string; outcome: string }[];
      kept: Record<string, unknown>;
    }[];
  };
  const cut = file.runs.at(-1);
  assert.ok(cut);
  cut.ended = null;
  const at = cut.steps.findIndex((one) => one.step === step);
  cut.steps = cut.steps.slice(0, at + 1);
  const last = cut.steps[at];
  assert.ok(last);
  last.outcome = "now";
  // Kept only once the step is done.
  cut.kept.tried = undefined;
  if (step === "implement") cut.kept.built = undefined;
  writeFileSync(world.runs, JSON.stringify(file));
  closedByAStart(world.runs);
  if (since.waited) {
    const waiting = new BuildRun(world.runs, 2);
    waiting.begin("take");
    waiting.end("stopped", "No room on the disk.", "transient");
    waiting.finish();
  }
  const card = world.kept.get(2);
  assert.ok(card);
  if (since.wrote)
    card.comments.push({
      author: "owner",
      body: since.wrote,
      at: now(),
      where: "card",
    });
  card.stage = "todo";
  const before = world.prompts.length;
  world.work.switch("build", false, "by the test");
  world.work.switch("build", true, "by the test");
  await settled(world.work);
  const prompts = world.prompts.slice(before);
  return {
    builds: prompts.filter((one) => isBuild(one)).length,
    checks: prompts.filter((one) => isTry(one)).length,
  };
}

test("cut off during the feature check: the card goes on with the check, and Build does not run", async () => {
  assert.deepEqual(await cutOffDuring("check-feature"), {
    builds: 0,
    checks: 1,
  });
});

test("a short wait after the restart hides neither Build nor what passed", async () => {
  assert.deepEqual(await cutOffDuring("check-feature", { waited: true }), {
    builds: 0,
    checks: 1,
  });
});

test("cut off during Build, or asked for more since: Build runs again", async () => {
  assert.equal((await cutOffDuring("implement")).builds, 1);
  const asked = { wrote: "Say it louder." };
  assert.equal((await cutOffDuring("check-feature", asked)).builds, 1);
});

test("a card filed for something noticed while building is nobody asking for more", async () => {
  const wrote = noticedComment(9);
  assert.equal((await cutOffDuring("check-feature", { wrote })).builds, 0);
});

// A job the factory closed on goes on where it was.
async function restarted(tried: { at: string; stale: boolean } | null) {
  const { copy } = await project();
  const kept = aCard();
  const { claude, prompts } = pretendClaude((options) =>
    isTry(options.prompt)
      ? found({ promises: [proven("It greets.")] })
      : "Done.\nSTATUS: done",
  );
  const { work, runs, checks } = setUp(kept, claude, copy, []);
  const cut = new BuildRun(runs, 2, () => new Date(0));
  cut.begin("implement");
  cut.end("passed", null);
  cut.keep({
    built: true,
    ...(tried ? { tried } : {}),
  });
  closedByAStart(runs);
  work.switch("build", true, "by the test");
  await settled(work);
  const last = readRuns(runs)
    .filter((one) => one.card === 2)
    .at(-1);
  return { prompts, checks, steps: last?.steps.map((one) => one.step) ?? [] };
}

// The order of tests and Try it for a run that stopped for the owner, in the
// line before 0.16.6 (nothing kept).
test("a card stopped at the old feature check is checked before it is tried", async () => {
  const { copy } = await project();
  const { claude } = pretendClaude((options) =>
    isTry(options.prompt)
      ? found({ promises: [proven("It greets.")] })
      : "Done.\nSTATUS: done",
  );
  const { work, runs } = setUp(aCard(), claude, copy, []);
  const cut = new BuildRun(runs, 2, () => new Date(0));
  cut.begin("check-feature");
  cut.end("stopped", null);
  cut.finish();
  work.switch("build", true, "by the test");
  await settled(work);
  const steps =
    readRuns(runs)
      .at(-1)
      ?.steps.map((one) => one.step) ?? [];
  assert.ok(steps.indexOf("quick-check") >= 0);
  assert.ok(steps.indexOf("quick-check") < steps.indexOf("check-feature"));
});

test("after a restart, Build that finished is not run again", async () => {
  const { prompts, steps } = await restarted(null);
  assert.ok(!prompts.some((one) => isBuild(one)));
  assert.ok(steps.includes("quick-check"));
  assert.ok(!steps.includes("implement"));
});
