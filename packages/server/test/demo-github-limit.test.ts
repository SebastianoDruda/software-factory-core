import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { run, WarmClaude } from "@software-factory/core";

import {
  FAILURES,
  pretend,
  pretendEnv,
} from "../../../scripts/demo-case/pretend.ts";
import { readRuns } from "../src/extensions/factory/builder/build-runs.ts";
import { BoardWork } from "../src/extensions/factory/builder/board-work.ts";
import { cardCopyName } from "../src/extensions/factory/builder/card-folders.ts";
import { Jobs } from "../src/extensions/factory/builder/jobs.ts";
import { copyMaker } from "../src/extensions/factory/builder/work-for.ts";
import { localBoard, localAddOn } from "../src/extensions/local/index.ts";
import { makeHome } from "../src/extensions/local/home.ts";
import { nothingIsStarted } from "../src/program-folders.ts";
import { available, settled } from "./builder-stage.ts";
import { project } from "./copied-project.ts";

// GitHub's hourly limit pretended in a demo, running out as a step ends: the
// real build line on the real board and code host of "This computer", the
// demo's stand-in for the agent and the step's real tools. Only the checks'
// commands are pretended.

const standIn = fileURLToPath(
  new URL("../../../scripts/demo-case/claude.mjs", import.meta.url),
);

for (const [after, step] of [
  ["build", "implement"],
  ["try", "check-feature"],
] as const)
  test(
    `the demo's limit runs out as ${after} ends: the card waits, carries on and does not do it again`,
    { skip: process.platform === "win32" },
    async (t) => {
      const { folder, source } = await project();
      await run("git", ["-C", source, "remote", "remove", "origin"]);
      const home = await makeHome(source);
      const factory = join(source, "factory");
      const git = join(mkdtempSync(join(tmpdir(), "limit-")), "demo");
      await run("git", ["init", "--quiet", git]);
      const env = pretendEnv(git);
      const file = env.KOBBLE_GITHUB_LIMIT_FILE ?? "";
      process.env.KOBBLE_GITHUB_LIMIT_FILE = file;
      const claude = new WarmClaude(standIn);
      t.after(() => {
        claude.stop("The test is over");
        delete process.env.KOBBLE_GITHUB_LIMIT_FILE;
      });
      const failure = FAILURES.find(
        (one) => one.name === `github-limit-after-${after}`,
      );
      assert.ok(failure);
      pretend(git, failure);

      const addOn = localAddOn();
      const tasks = addOn.tasks?.(localBoard(home), factory);
      const codeHost = addOn.codeHost?.(home, factory);
      assert.ok(tasks && codeHost);
      const { cards } = tasks;
      const { number } = await cards.create("Four", "Add a line.", "todo");

      // Kobble's own clock, moved on past the wait.
      let later = 0;
      const now = () => new Date(Date.now() + later);
      const runs = join(mkdtempSync(join(tmpdir(), "runs-")), "runs.json");
      nothingIsStarted();
      const copyOf = copyMaker(
        source,
        join(folder, "copies"),
        codeHost,
        available,
      );
      const jobs = new Jobs({
        cards,
        codeHost,
        claude,
        available,
        runs,
        now,
        copies: { build: (card) => copyOf(cardCopyName(card)) },
        shell: () => Promise.resolve({ ok: true, output: "" }),
      });
      const work = new BoardWork({
        cards,
        pullRequests: codeHost,
        jobs,
        onChange: () => undefined,
        now,
        places: () => 1,
      });
      t.after(() => {
        work.stop();
      });
      const ran = () => readRuns(runs).flatMap((one) => one.steps);
      const times = () => ran().filter((one) => one.step === step);

      work.switch("build", true, "by the test");
      await settled(work);
      assert.equal(times()[0]?.outcome, "passed");
      assert.match(work.view().builder.problem ?? "", /GitHub's hourly limit/);
      await assert.rejects(cards.list(), /rate limit/);

      // The limit opens again.
      const limit = JSON.parse(readFileSync(file, "utf8")) as object;
      writeFileSync(
        file,
        JSON.stringify({ ...limit, until: new Date(0).toISOString() }),
      );
      later = 3 * 60_000;
      await work.refresh();
      await settled(work);
      assert.equal(times().length, 1);
      assert.equal((await cards.show(number)).stage, "review");
    },
  );
