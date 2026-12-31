import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { run } from "@software-factory/core";

import { project, settled, setUp } from "./builder-stage.ts";
import { aCard, merging, writesHello } from "./merge-stage.ts";

// Only code the checks saw is delivered: what changes while they run, or
// after them, is checked before it is pushed or merged.

// The checks, green; `then` is told the copy and which run of them this is.
function checks(then: (copy: string, run: number) => Promise<void> | void) {
  let runs = 0;
  const shell = async (copy: string, command: string) => {
    if (command === "npm test") await then(copy, ++runs);
    return { ok: true, output: "" };
  };
  return { shell, runs: () => runs };
}

// The file as the card's branch holds it where the code lives.
const pushed = (folder: string, file: string) =>
  run("git", [
    "-C",
    join(folder, "origin.git"),
    "show",
    `factory/issue-2:${file}`,
  ]);

async function built(
  then: Parameters<typeof checks>[0],
  more: (folder: string) => object = () => ({}),
) {
  const { copy, folder } = await project();
  const kept = aCard();
  const checked = checks(then);
  const staged = setUp(kept, writesHello().claude, copy, [], 1, {
    shell: checked.shell,
    ...more(folder),
  });
  staged.work.switch("build", true, "by the test");
  await settled(staged.work);
  return { ...staged, kept, folder, checked };
}

test("a file changed while the checks run is not pushed until they ran on it", async () => {
  const onTheBranch: Promise<string>[] = [];
  const { kept, folder, checked } = await built(async (copy, at) => {
    if (at === 1) writeFileSync(join(copy, "LATE.md"), "Late");
    // Looked at as the second run starts: nothing was pushed yet.
    if (at === 2)
      onTheBranch.push(
        run("git", [
          "-C",
          copy,
          "branch",
          "--remotes",
          "--list",
          "origin/factory/issue-2",
        ]),
      );
  });
  assert.deepEqual(await Promise.all(onTheBranch), [""]);
  assert.equal(checked.runs(), 2);
  assert.equal(await pushed(folder, "app/LATE.md"), "Late");
  assert.equal(kept.get(2)?.stage, "review");
});

test("a check that writes the same file each time runs again once, not for ever", async () => {
  const { checked, kept } = await built((copy) => {
    writeFileSync(join(copy, "generated.txt"), "Always the same");
  });
  assert.equal(checked.runs(), 2);
  assert.equal(kept.get(2)?.stage, "review");
});

test("code that never holds still while the checks run is never pushed", async () => {
  const { checked, folder } = await built((copy, at) => {
    writeFileSync(join(copy, "stamp.txt"), String(at));
  });
  assert.ok(checked.runs() >= 3);
  await assert.rejects(pushed(folder, "app/stamp.txt"));
});

test("a branch that moved after its checks is not merged: they run on it first", async () => {
  let moved = false;
  const heads: (string | undefined)[] = [];
  const { kept, folder, checked } = await built(
    () => undefined,
    (folder) => {
      const host = merging(folder, async () => {
        if (moved) return;
        moved = true;
        // Somebody else's commit on the card's branch, as the merge starts.
        const at = join(folder, "somebody");
        const origin = join(folder, "origin.git");
        const git = (...args: string[]) => run("git", ["-C", at, ...args]);
        await run("git", ["clone", "--quiet", origin, at]);
        await git("switch", "--quiet", "factory/issue-2");
        writeFileSync(join(at, "app", "THEIRS.md"), "Theirs");
        await git("add", "--all");
        await git("commit", "--quiet", "-m", "Theirs");
        await git("push", "--quiet", "origin", "factory/issue-2");
        // As a code host turns down a merge of a commit that moved.
        throw new Error("Head branch was modified.");
      });
      return {
        mergeOnGreen: () => true,
        codeHost: {
          ...host.codeHost,
          merge: (number: number, head?: string) => {
            heads.push(head);
            return host.codeHost.merge(number);
          },
        },
      };
    },
  );
  assert.equal(kept.get(2)?.stage, "done");
  assert.equal(heads.length, 2);
  assert.ok(heads.every(Boolean) && heads[0] !== heads[1]);
  assert.equal(await pushed(folder, "app/THEIRS.md"), "Theirs");
  assert.ok(checked.runs() >= 2);
});
