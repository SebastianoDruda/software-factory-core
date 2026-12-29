import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { readRuns } from "../src/extensions/factory/builder/build-runs.ts";
import { cardCopyName } from "../src/extensions/factory/builder/card-folders.ts";
import { keptOnceFound } from "../src/extensions/factory/builder/job-place.ts";
import { copyMaker } from "../src/extensions/factory/builder/work-for.ts";
import { OverLimit } from "../src/refused.ts";
import {
  available,
  pretendClaude,
  project,
  settled,
  setUp,
} from "./builder-stage.ts";
import { cardFour } from "./card-four.ts";
import { isBuild, isTry } from "./step-prompts.ts";

// GitHub's hourly limit used up while an agent works: what it finished is
// noted as finished, so it is not done again after the wait. The card's
// folder is looked up as in the real factory, which asks GitHub for the
// name of the main branch.

for (const [step, isStep] of [
  ["Build", isBuild],
  ["Try it", isTry],
] as const)
  test(`the limit used up as ${step} ends: after the wait the card carries on, without doing it again`, async () => {
    const { folder, source } = await project();
    const { kept } = cardFour();
    let time = Date.parse("2026-01-01T10:00:00Z");
    const now = () => new Date(time);
    let over = false;
    let used = false;
    const { claude, prompts } = pretendClaude((options) => {
      if (isBuild(options.prompt))
        writeFileSync(join(options.cwd, "app", "FOUR.md"), "x");
      if (!used && isStep(options.prompt)) over = used = true;
      return "Done.\nSTATUS: done";
    });
    const github = {
      baseBranch: () =>
        over
          ? Promise.reject(
              new OverLimit("API rate limit exceeded", new Date(time + 60_000)),
            )
          : Promise.resolve("main"),
    };
    const copyOf = copyMaker(source, join(folder, "copies"), github, available);
    const { work, prs, runs } = setUp(
      kept,
      claude,
      copyOf,
      [],
      1,
      { now, copies: { build: (number) => copyOf(cardCopyName(number)) } },
      { now },
    );
    prs.pullRequests.baseBranch = github.baseBranch;
    work.switch("build", true, "by the test");
    await settled(work);
    const ran = () => readRuns(runs).flatMap((run) => run.steps);
    const finished = step === "Build" ? "implement" : "check-feature";
    assert.equal(ran().find((one) => one.step === finished)?.outcome, "passed");
    assert.match(work.view().builder.problem ?? "", /GitHub's hourly limit/);

    over = false;
    time += 120_000;
    await work.refresh();
    await settled(work);
    assert.equal(prompts.filter(isStep).length, 1);
    assert.ok(ran().some((one) => one.step === "quick-check"));
    assert.equal(kept.get(4)?.stage, "review");
  });

test("a card's folder whose look-up failed is asked for again, and then kept", async () => {
  let asked = 0;
  const folder = keptOnceFound(() =>
    ++asked === 1
      ? Promise.reject(new Error("GitHub did not answer"))
      : Promise.resolve("card-4"),
  );
  await assert.rejects(folder, /did not answer/);
  assert.equal(await folder(), "card-4");
  assert.equal(await folder(), "card-4");
  assert.equal(asked, 2);
});
