import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { setTimeout } from "node:timers/promises";

import { run } from "@software-factory/core";

import {
  BuildRun,
  readRuns,
} from "../src/extensions/factory/builder/build-runs.ts";
import { stopLeftoversIn } from "../src/extensions/factory/builder/leftovers.ts";
import {
  closing,
  onOpenStep,
} from "../src/extensions/factory/builder/step-closing.ts";
import type { BuildCopy } from "../src/extensions/factory/builder/turn.ts";
import { alive } from "../src/processes.ts";
import { waitTime } from "./waiting.ts";

const folder = () => realpathSync(mkdtempSync(join(tmpdir(), "closing-")));
const runsIn = () => join(folder(), "build-runs.json");

async function card() {
  const copy = folder();
  await run("git", ["-C", copy, "init", "--quiet"]);
  const at = {
    name: "card-7",
    build: () => Promise.resolve({ path: copy } as BuildCopy),
  };
  return { copy, at };
}

// A program left behind as an agent's command leaves one: a shell, whose
// parent has ended, so nothing here started it.
async function leftBehind(cwd: string): Promise<number> {
  const shell = spawn("/bin/sh", ["-c", "sleep 30 >/dev/null 2>&1 & echo $!"], {
    cwd,
    stdio: ["ignore", "pipe", "ignore"],
  });
  let said = "";
  shell.stdout.on("data", (chunk: Buffer) => {
    said += chunk.toString();
  });
  await once(shell, "close");
  return Number(said);
}

test(
  "a step ends with a program still running in the card's copy: it is stopped, and the card's history says what, how far the step got and whether work was left",
  { skip: process.platform === "win32" },
  async () => {
    const { copy, at } = await card();
    const runs = runsIn();
    const record = new BuildRun(runs, 7);
    record.begin("implement");
    const step = closing(at, 7, record, () => undefined);
    await step.at.build();
    const pid = await leftBehind(copy);
    writeFileSync(join(copy, "half.txt"), "half done");
    step.onActivity("Running the tests");
    // What the sweep after a turn says is not what the step was doing.
    await stopLeftoversIn(copy, step.onActivity);
    const pid2 = await leftBehind(copy);

    await step.close();
    record.end("passed", null);

    const stopped = readRuns(runs)[0]?.steps[0]?.stopped;
    assert.deepEqual(stopped, {
      programs: ["sleep", "sleep"],
      session: false,
      changes: true,
      last: "Running the tests",
    });
    const inTime = waitTime();
    while ((alive(pid) || alive(pid2)) && inTime()) await setTimeout(50);
    assert.equal(alive(pid), false);
    assert.equal(alive(pid2), false);
  },
);

test("a step that left nothing running says nothing more in the history", async () => {
  const { at } = await card();
  const runs = runsIn();
  const record = new BuildRun(runs, 7);
  record.begin("implement");
  const step = closing(at, 7, record, () => undefined);
  await step.at.build();
  await step.close();
  record.end("passed", null);
  assert.equal(readRuns(runs)[0]?.steps[0]?.stopped, undefined);
});

test("no agent session starts on a step that has ended, until the step is begun again", async () => {
  const record = new BuildRun(runsIn(), 7);
  let started = 0;
  const agent = onOpenStep(record, 7, () => {
    started++;
    return Promise.resolve({ status: "done", text: "" });
  });
  const turn = () => agent("Go on", { id: "one", resume: false });
  record.begin("implement");
  await turn();
  record.end("passed", null);
  await assert.rejects(turn(), /step that has ended/);
  assert.equal(started, 1);
  record.begin("implement");
  await turn();
  assert.equal(started, 2);
});
