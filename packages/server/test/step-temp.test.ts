import assert from "node:assert/strict";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  closeLog,
  openLog,
  readLog,
  type RunOptions,
} from "@software-factory/core";

import { removeCardFolder } from "../src/extensions/factory/builder/card-folders.ts";
import {
  removeStepTemps,
  stepTemp,
} from "../src/extensions/factory/builder/step-temp.ts";
import {
  type Kept,
  pretendClaude,
  project,
  settled,
  setUp,
} from "./builder-stage.ts";

// A builder step's temporary folder goes when the step ends, and nothing
// else in the computer's temporary folder is touched. What still runs in it
// is stopped first: copy-leftovers.test.ts, with real programs.

const copyIn = () => join(mkdtempSync(join(tmpdir(), "c-")), "card-7");

// What a command does that makes a temporary folder and leaves it.
function leaveBehind(folder: string): string {
  const made = mkdtempSync(join(folder, "tmp."));
  writeFileSync(join(made, "README.md"), "kept");
  return made;
}

for (const [how, turn] of [
  ["ends well", () => "Added a greeting.\nSTATUS: done"],
  [
    "fails",
    () => {
      throw new Error("Something broke");
    },
  ],
] as const)
  test(`A builder step that ${how} leaves nothing behind`, async () => {
    const { copy } = await project();
    const kept = new Map<number, Kept>([
      [2, { title: "Greet", stage: "todo", body: "Hi.", comments: [] }],
    ]);
    const steps: RunOptions[] = [];
    const made: string[] = [];
    const { claude } = pretendClaude((options) => {
      steps.push(options);
      made.push(leaveBehind(options.tempFolder ?? ""));
      writeFileSync(join(options.cwd, "app", "HELLO.md"), "Hello");
      return turn();
    });
    const staged = setUp(kept, claude, copy, []);
    staged.work.switch("build", true, "by the test");
    await settled(staged.work);
    staged.work.stop();
    assert.ok(made.length > 0);
    for (const { tempFolder, env } of steps) {
      assert.equal(existsSync(tempFolder ?? ""), false);
      // What Kobble's processes share stays in the computer's folder.
      assert.equal(env?.PWTEST_SOCKETS_DIR, process.env.PWTEST_SOCKETS_DIR);
      assert.ok(env?.KOBBLE_COPY_PLACES);
    }
  });

test("Only this copy's own temporary folders are removed", async () => {
  const copy = copyIn();
  const other = copy.replace(/card-7$/, "card-70");
  const mine = await stepTemp(copy);
  const theirs = await stepTemp(other);
  const somebody = mkdtempSync(join(tmpdir(), "kobble-somebody-"));
  leaveBehind(mine.folder);
  const alike = `${mine.folder}-notes`;
  mkdirSync(alike);
  await mine.end();
  assert.equal(existsSync(mine.folder), false);
  for (const folder of [theirs.folder, somebody, alike])
    assert.ok(existsSync(folder), folder);
  await theirs.end();
});

test("A folder left by a step that never ended goes with the next one, or with the card's folder", async () => {
  const copy = copyIn();
  const crashed = await stepTemp(copy);
  leaveBehind(crashed.folder);
  const next = await stepTemp(copy);
  assert.equal(existsSync(crashed.folder), false);
  leaveBehind(next.folder);
  // Not a git project here: only the temporary folders matter.
  await removeCardFolder(copy, copy, { keepData: false }).catch(() => {
    /* no git to prune */
  });
  assert.equal(existsSync(next.folder), false);
  await removeStepTemps(copy);
  assert.deepEqual(
    readdirSync(tmpdir()).filter((one) => next.folder.endsWith(one)),
    [],
  );
});

test("The log names what was left, never a cache Node or Playwright keeps", async () => {
  const home = mkdtempSync(join(tmpdir(), "step-log-"));
  openLog({ home });
  const caches = await stepTemp(copyIn());
  mkdirSync(join(caches.folder, "node-compile-cache"));
  await caches.end();
  const left = await stepTemp(copyIn());
  mkdirSync(join(left.folder, "node-compile-cache"));
  writeFileSync(join(left.folder, "notes.txt"), "");
  await left.end();
  closeLog();
  assert.deepEqual(
    readLog(home)
      .filter((line) => line.what === "step.temp-removed")
      .map((line) => line.why),
    ["The step left these behind: notes.txt"],
  );
});
