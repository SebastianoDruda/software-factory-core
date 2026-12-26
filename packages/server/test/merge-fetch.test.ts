import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { run } from "@software-factory/core";

import { holdsNewestMain } from "../src/extensions/factory/builder/merge-step.ts";

// The cards' copies share one git store, so two merges may download into it
// at the same moment.
test("a merge's download waits for another one's lock on the shared git store", async () => {
  const root = mkdtempSync(join(tmpdir(), "merge-fetch-"));
  const origin = join(root, "origin");
  const copy = join(root, "copy");
  const git = (folder: string, ...args: string[]) =>
    run("git", [
      "-C",
      folder,
      "-c",
      "user.name=t",
      "-c",
      "user.email=t@t",
      ...args,
    ]);
  await run("git", ["init", "--quiet", "--initial-branch=main", origin]);
  await git(origin, "commit", "--quiet", "--allow-empty", "-m", "one");
  await run("git", ["clone", "--quiet", origin, copy]);
  await git(origin, "commit", "--quiet", "--allow-empty", "-m", "two");
  const lock = join(copy, ".git", "refs", "remotes", "origin", "main.lock");
  writeFileSync(lock, "");
  const freed = setTimeout(() => {
    rmSync(lock);
  }, 500);
  try {
    // Main moved: the copy's commit does not hold it.
    assert.equal(await holdsNewestMain(copy, "main"), false);
  } finally {
    clearTimeout(freed);
    rmSync(root, { recursive: true, force: true });
  }
});
