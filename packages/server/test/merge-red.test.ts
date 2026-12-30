import assert from "node:assert/strict";
import {
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { setTimeout } from "node:timers/promises";

import { run } from "@software-factory/core";
import { readRuns } from "../src/extensions/factory/builder/build-runs.ts";
import { settled } from "./builder-stage.ts";
import { failedTestsSaid, TIMED_OUT, WRONG } from "./failed-tests-said.ts";
import {
  inReview,
  lastOf,
  mainTree,
  type StageOptions,
} from "./merge-job-stage.ts";
import { mainMoves } from "./merge-stage.ts";
import { isRedTests } from "./step-prompts.ts";

// A red card is found earlier, mended at once and never holds up the others:
// it is mended beside the merge line, the card at fault in a red group is
// found with only what failed, and the same red code is never tested again.

const holds = (cwd: string, card: number) =>
  existsSync(join(cwd, `HELLO-${String(card)}.md`)) ||
  existsSync(join(cwd, "app", `HELLO-${String(card)}.md`));
// Bolt's fix is a file of its own.
const fixed = (cwd: string) =>
  [cwd, join(cwd, "app")].some(
    (folder) =>
      existsSync(folder) &&
      readdirSync(folder).some((file) => file.startsWith("FIX-")),
  );
const red = (card: number) => (cwd: string) => holds(cwd, card) && !fixed(cwd);

const DEAD: StageOptions = {
  commands: { quick: [{ name: "dead code", command: "dead-code" }] },
  redIn: red(4),
  fails: (cwd, command) =>
    command === "dead-code" && red(4)(cwd) ? "app/HELLO-4.md" : null,
};

async function until(done: () => boolean) {
  while (!done()) await setTimeout(20);
}

const comments = (stage: Awaited<ReturnType<typeof inReview>>, n: number) =>
  (stage.kept.get(n)?.comments ?? []).map((one) => one.body).join("\n");

test("two cards wait and the first is red: it is mended while the second is merged", async () => {
  const stage = await inReview({ cards: [2, 3], places: 2, redIn: red(2) });
  await mainMoves(stage.folder);
  const tests = stage.gates.close("tests");
  const fixing = stage.gates.close("fix");
  stage.work.merges.add(2, true);
  await tests;
  stage.work.merges.add(3, true);
  stage.gates.open("tests");
  await fixing;
  await until(() => stage.kept.get(3)?.stage === "done");

  assert.deepEqual(stage.work.merges.of(2), {
    phase: "fixing",
    resolve: false,
  });
  stage.gates.open("fix");
  await settled(stage.work);
  assert.equal(stage.kept.get(2)?.stage, "done");
  assert.equal(stage.trees.at(-1), await mainTree(stage.folder));
});

test("a red group: the card at fault is found with only what failed, the other merges after one run", async () => {
  const stage = await inReview({ cards: [2, 3, 4], places: 3, ...DEAD });
  await mainMoves(stage.folder);
  const tests = stage.gates.close("tests");
  stage.work.merges.add(2, true);
  await tests;
  stage.work.merges.add(3, true);
  stage.work.merges.add(4, true);
  stage.gates.open("tests");
  await settled(stage.work);

  assert.equal(stage.kept.get(3)?.stage, "done", lastOf(stage.kept.get(3)));
  assert.equal(stage.kept.get(4)?.stage, "done", lastOf(stage.kept.get(4)));
  // All tests: card 2, the group, card 3, and card 4 once it was mended.
  assert.equal(stage.trees.length, 4);
  assert.match(comments(stage, 4), /Dead code: HELLO-4\.md/);
  assert.doesNotMatch(comments(stage, 3), /Dead code/);
  const notes = readRuns(stage.runs)
    .filter((one) => one.card === 4)
    .flatMap((one) => one.steps.map((step) => step.note ?? ""));
  assert.ok(notes.some((note) => note.startsWith("Dead code: HELLO-4.md")));
});

// The group's failing test came with card 4: a run told to run it where it is
// not says it could not find it, which is no fault of the card run there.
const OWN_TEST: StageOptions = {
  commands: { testFile: "run-test {file}" },
  redIn: red(4),
  says: "test at app/four.test.js:1:1\n✖ greets\nℹ fail 1",
  fails: (cwd, command) => {
    const file = /^run-test "(.*)"$/.exec(command)?.[1];
    if (file === undefined) return null;
    if (!existsSync(file)) return `Could not find '${file}'`;
    return red(4)(cwd) ? "1 test failed" : null;
  },
};

test("a red group: a card without the failing test is not blamed for it", async () => {
  const stage = await inReview({ cards: [2, 3, 4, 5], places: 4, ...OWN_TEST });
  // Card 4 brings the test, on its branch.
  const copy = join(stage.folder, "copies", "card-4");
  writeFileSync(join(copy, "app", "four.test.js"), "");
  const git = (...args: string[]) => run("git", ["-C", copy, ...args]);
  await git("add", "app/four.test.js");
  await git("commit", "--quiet", "-m", "its test");
  await git("push", "--quiet", "origin", "HEAD");
  await mainMoves(stage.folder);
  const tests = stage.gates.close("tests");
  stage.work.merges.add(2, true);
  await tests;
  for (const number of [3, 4, 5]) stage.work.merges.add(number, true);
  stage.gates.open("tests");
  await settled(stage.work);

  for (const number of [3, 5]) {
    assert.equal(stage.kept.get(number)?.stage, "done");
    assert.doesNotMatch(comments(stage, number), /mends it/);
    const notes = readRuns(stage.runs)
      .filter((one) => one.card === number)
      .flatMap((one) => one.steps.map((step) => step.note));
    assert.ok(
      notes.includes(
        "None of the tests that failed together are in this card.",
      ),
    );
  }
  assert.match(comments(stage, 4), /mends it/);
});

test("a red group's long output: the card's copy holds all of it when Bolt starts, also one made only then", async () => {
  const output = [
    "✖ app/HELLO-4.md",
    ...Array.from({ length: 60 }, (_, n) => `line ${String(n)}`),
  ].join("\n");
  const stage = await inReview({
    cards: [2, 4, 3],
    places: 3,
    ...DEAD,
    fails: (cwd, command) =>
      command === "dead-code" && red(4)(cwd) ? output : null,
  });
  // Built elsewhere: no copy of card 4 here, and it is not the last of the
  // group, in whose copy the group is tested.
  const copy = join(stage.folder, "copies", "card-4");
  rmSync(copy, { recursive: true, force: true });
  await mainMoves(stage.folder);
  const tests = stage.gates.close("tests");
  const fixing = stage.gates.close("fix");
  stage.work.merges.add(2, true);
  await tests;
  stage.work.merges.add(4, true);
  stage.work.merges.add(3, true);
  stage.gates.open("tests");
  await fixing;

  const told = stage.prompts.find(isRedTests) ?? "";
  const file = /the full output is in (\S+\.txt)/.exec(told)?.[1] ?? "none";
  assert.equal(readFileSync(join(copy, file), "utf8"), output);
  // No folder made before git made the copy was set aside as a broken one.
  assert.equal(existsSync(join(stage.folder, "copies", "kept")), false);
  stage.gates.open("fix");
  await settled(stage.work);
});

test("Bolt finds nothing to change: the card stops, its code not tested again", async () => {
  const stage = await inReview({ redIn: red(2), fixesNothing: true });
  await mainMoves(stage.folder);
  const before = await mainTree(stage.folder);
  stage.work.merges.add(2, true);
  await settled(stage.work);

  assert.equal(stage.kept.get(2)?.stage, "review");
  assert.match(lastOf(stage.kept.get(2)), /still red after Bolt.s fix/);
  assert.equal(stage.trees.length, 1);
  assert.equal(await mainTree(stage.folder), before);
  assert.equal(stage.work.merges.of(2), null);
});

test("only tests that ran out of time: the stop says so, else it says red", async () => {
  for (const [failed, reason] of [
    [[TIMED_OUT, TIMED_OUT], /Not merged yet: the tests ran out of time\./],
    [[TIMED_OUT, WRONG], /still red after Bolt.s fix/],
  ] as const) {
    const stage = await inReview({
      redIn: red(2),
      fixesNothing: true,
      says: failedTestsSaid(...failed),
    });
    await mainMoves(stage.folder);
    stage.work.merges.add(2, true);
    await settled(stage.work);

    assert.equal(stage.kept.get(2)?.stage, "review");
    assert.match(lastOf(stage.kept.get(2)), reason);
  }
});

test("Stop on a red card that waits for Bolt: the card still says what failed", async () => {
  const stage = await inReview({
    cards: [2, 3],
    places: 1,
    redIn: (cwd) => red(2)(cwd) || red(3)(cwd),
  });
  await mainMoves(stage.folder);
  const fixing = stage.gates.close("fix");
  stage.work.merges.add(2, true);
  stage.work.merges.add(3, true);
  await fixing;
  await until(() => stage.work.merges.of(3)?.queued === true);
  stage.work.merges.stop(3, "The owner pressed Stop on the merge");
  stage.gates.open("fix");
  await settled(stage.work);

  assert.match(lastOf(stage.kept.get(3)), /before Bolt mended it/);
  assert.equal(stage.kept.get(3)?.stage, "review");
});
