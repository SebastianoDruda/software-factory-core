import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  BuildRun,
  passedBeforeStop,
  readRuns,
  runsView,
} from "../src/extensions/factory/builder/build-runs.ts";
import { closeCutRuns } from "../src/extensions/factory/builder/close-cut.ts";

// The builder's runs, step by step: written as they go, the newest kept,
// each card's last one and the failures over the last runs.

const fileIn = () => join(mkdtempSync(join(tmpdir(), "runs-")), "runs.json");

test("a run is written as it goes: the step on now, then how it ended", () => {
  const file = fileIn();
  const run = new BuildRun(file, 7, () => new Date(0));
  run.begin("implement");
  assert.equal(readRuns(file)[0]?.steps[0]?.outcome, "now");
  run.end("failed", `  ${"x".repeat(500)}  `);
  run.end("passed", null);
  run.finish();
  const kept = readRuns(file).at(0);
  assert.ok(kept);
  const first = kept.steps.at(0);
  assert.ok(first);
  assert.equal(first.outcome, "failed");
  assert.equal(first.note?.length, 400);
  assert.equal(kept.ended, new Date(0).toISOString());
});

test("history keeps more than 30 recent runs and expires history by age", () => {
  const file = fileIn();
  for (let n = 1; n <= 32; n++)
    new BuildRun(file, n, () => new Date(n * 1000)).finish();
  assert.equal(readRuns(file).length, 32);
  new BuildRun(file, 100, () => new Date("1970-02-01")).finish();
  assert.deepEqual(
    readRuns(file).map((run) => run.card),
    [100],
  );
  writeFileSync(file, "not json");
  assert.deepEqual(readRuns(file), []);
  assert.deepEqual(readRuns(join(tmpdir(), "nothing-here.json")), []);
});

test("each card's last run, and how often each step failed in the last runs", () => {
  const step = (name: string, outcome: "passed" | "failed" | "stopped") => ({
    step: name,
    outcome,
    at: "",
    note: null,
  });
  const view = runsView([
    {
      card: 1,
      started: "a",
      ended: "b",
      steps: [step("checks", "failed"), step("checks", "failed")],
    },
    {
      card: 2,
      started: "c",
      ended: "d",
      steps: [step("implement", "stopped")],
    },
    { card: 1, started: "e", ended: null, steps: [step("checks", "passed")] },
  ]);
  assert.deepEqual(view.last[1], [step("checks", "passed")]);
  assert.deepEqual(view.failures, { checks: 1, implement: 1 });
});

test("the steps a card's last run passed count only when the factory closed on it", () => {
  const file = fileIn();
  const ended = new BuildRun(file, 7, () => new Date(0));
  ended.begin("check-feature");
  ended.end("passed", null);
  ended.finish();
  assert.deepEqual(passedBeforeStop(readRuns(file), 7), []);
  const cut = new BuildRun(file, 7, () => new Date(1000));
  cut.begin("implement");
  cut.end("passed", null);
  cut.begin("check-feature");
  cut.end("passed", null);
  cut.begin("checks");
  const runs = readRuns(file);
  assert.deepEqual(passedBeforeStop(runs, 7), ["implement", "check-feature"]);
  assert.equal(runs.at(-1)?.steps[0]?.ended, new Date(1000).toISOString());
  assert.deepEqual(passedBeforeStop(runs, 8), []);
});

test("a step keeps what it was at, when that took long enough to matter", async () => {
  const file = fileIn();
  let at = 0;
  const after =
    (seconds: number, during: () => unknown = () => undefined) =>
    () => {
      during();
      at += seconds * 1000;
      return Promise.resolve();
    };
  const parts = () => readRuns(file)[0]?.steps.at(-1)?.parts ?? [];
  const run = new BuildRun(file, 7, () => new Date(at));
  // Before any step there is nothing to keep it with.
  await run.during("github", undefined, after(60));
  run.begin("checks");
  await run.during("github", undefined, after(1));
  await run.during(
    "command",
    "npm run verify -H Bearer abc",
    after(600, () => {
      assert.equal(parts()[0]?.ended, undefined);
    }),
  );
  await run.during("push", undefined, async () => {
    await run.during("github", undefined, after(120));
  });
  await assert.rejects(
    run.during("agent", "build", async () => {
      await after(60)();
      throw new Error("gone");
    }),
  );
  assert.deepEqual(
    parts().map(({ what, name, at: from, ended }) => [
      what,
      name,
      Date.parse(ended ?? "") - Date.parse(from),
    ]),
    [
      ["command", "npm run verify -H Bearer [redacted]", 600_000],
      ["push", undefined, 120_000],
      ["agent", "build", 60_000],
    ],
  );
});

test("a run cut off ends what its step was at, too", () => {
  const file = fileIn();
  const step = {
    step: "checks",
    outcome: "now",
    at: new Date(0).toISOString(),
    note: null,
    parts: [{ what: "command", at: new Date(0).toISOString() }],
  };
  writeFileSync(
    file,
    JSON.stringify({
      runs: [{ card: 7, started: step.at, ended: null, steps: [step] }],
    }),
  );
  const end = new Date(90_000).toISOString();
  closeCutRuns(file, {
    running: () => false,
    endOf: () => ({ at: end, cause: "crashed", why: "it crashed" }),
    now: new Date(90_000),
  });
  assert.equal(readRuns(file)[0]?.steps[0]?.parts?.[0]?.ended, end);
});
