import assert from "node:assert/strict";
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { readRuns } from "../src/extensions/factory/builder/build-runs.ts";
import { pretendClaude, project, settled, setUp } from "./builder-stage.ts";
import { lastOf } from "./merge-job-stage.ts";
import { aCard, merging, onMain } from "./merge-stage.ts";
import { isBuild, isRedTests, isTry } from "./step-prompts.ts";

// All tests run once, on the code that is merged, with what Mimic fixed in it.

async function built({ fixes = true, auto = true } = {}) {
  const { copy, folder } = await project();
  const kept = aCard(2);
  const { claude } = pretendClaude((options) => {
    if (isBuild(options.prompt))
      writeFileSync(join(options.cwd, "app", "HELLO-2.md"), "Hello");
    if (isTry(options.prompt) && fixes)
      writeFileSync(join(options.cwd, "app", "FIX.md"), "A word fixed");
    return "Done.\nSTATUS: done";
  });
  // Whether the fix was there each time all tests ran.
  const tested: boolean[] = [];
  const stage = setUp(kept, claude, copy, [], 1, {
    codeHost: merging(folder).codeHost,
    mergeOnGreen: () => auto,
    shell: (cwd, command) => {
      if (command === "npm test") tested.push(existsSync(join(cwd, "FIX.md")));
      return Promise.resolve({ ok: true, output: "" });
    },
  });
  stage.work.switch("build", true, "by the test");
  await settled(stage.work);
  const steps = readRuns(stage.runs).flatMap((one) => one.steps);
  return { card: kept.get(2), folder, tested, steps };
}

const failedSteps = (steps: { step: string; outcome: string }[]) =>
  steps.filter((one) => one.outcome === "failed").map((one) => one.step);

test("a fix by Mimic on a card that merges by itself is tested once, in the merge line", async () => {
  const { card, folder, tested, steps } = await built();
  assert.equal(card?.stage, "done", lastOf(card));
  assert.deepEqual(tested, [true]);
  assert.ok(await onMain(folder, "app/FIX.md"));
  assert.deepEqual(failedSteps(steps), []);
  assert.doesNotMatch(
    card.comments.map((one) => one.body).join("\n"),
    /not every check/i,
  );
});

test("a fix by Mimic on a card that waits in Review is tested when it is merged", async () => {
  const { card, tested, steps } = await built({ auto: false });
  assert.equal(card?.stage, "review", lastOf(card));
  assert.deepEqual(tested, []);
  assert.match(lastOf(card), /all tests run when you press Merge/);
  assert.doesNotMatch(lastOf(card), /every check passes/);
  assert.deepEqual(failedSteps(steps), []);
});

test("Mimic changing nothing runs no further tests", async () => {
  const { card, tested } = await built({ fixes: false });
  assert.equal(card?.stage, "done", lastOf(card));
  assert.deepEqual(tested, [false]);
});

test("a lint that breaks down in the quick check is not the card's fault: all tests run", async () => {
  const { copy, folder } = await project();
  const kept = aCard(2);
  const { claude, prompts } = pretendClaude((options) => {
    const write = (file: string, text: string) => {
      writeFileSync(join(options.cwd, "app", file), text);
    };
    if (isBuild(options.prompt)) {
      write("package.json", '{"scripts":{"lint:files":"eslint","test":"x"}}');
      write("price.ts", "export const price = 1;\n");
      write("price.test.ts", 'import "./price.ts";\n');
    }
    return "Done.\nSTATUS: done";
  });
  const ran: string[] = [];
  const stage = setUp(kept, claude, copy, [], 1, {
    codeHost: merging(folder).codeHost,
    shell: (_, command) => {
      ran.push(command);
      const broke = command.includes("lint:files");
      const output = broke ? "Oops! Something went wrong! :(" : "";
      return Promise.resolve({ ok: !broke, output });
    },
  });
  stage.work.switch("build", true, "by the test");
  await settled(stage.work);
  assert.equal(kept.get(2)?.stage, "review", lastOf(kept.get(2)));
  assert.ok(ran.some((one) => one.includes("lint:files")));
  assert.equal(ran.filter((one) => one === "npm test").length, 1);
  assert.equal(prompts.filter(isRedTests).length, 0);
});
