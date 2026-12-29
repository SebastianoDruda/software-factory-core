import assert from "node:assert/strict";
import {
  appendFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test, type TestContext } from "node:test";

import { run } from "@software-factory/core";

import { checkOnce } from "../src/extensions/factory/builder/checks.ts";

// Work brought back by a revert comes with its old run record, under the
// earlier card's name: the checks take it as it is, on a real repository.

const OLD = "factory/runs/issue-7-list.md";

// A project whose main has had the earlier card's record merged and taken
// back again, with the card's copy on a branch of its own.
async function project(t: TestContext) {
  const copy = mkdtempSync(join(tmpdir(), "record-back-"));
  t.after(() => {
    rmSync(copy, { recursive: true, force: true });
  });
  const git = async (...args: string[]) =>
    (
      await run("git", [
        "-C",
        copy,
        "-c",
        "user.name=t",
        "-c",
        "user.email=t@t",
        ...args,
      ])
    ).trim();
  const write = (file: string, text: string) => {
    mkdirSync(dirname(join(copy, file)), { recursive: true });
    writeFileSync(join(copy, file), text);
  };
  const commit = async (message: string) => {
    await git("add", "-A");
    await git("commit", "--quiet", "--allow-empty", "-m", message);
  };
  await git("init", "--quiet", "--initial-branch=main");
  await commit("start");
  await git("checkout", "--quiet", "-b", "earlier");
  write(OLD, "What card 7 did.\n");
  await commit("card 7");
  await git("checkout", "--quiet", "main");
  await git("merge", "--quiet", "--no-ff", "-m", "Merge card 7", "earlier");
  await git("revert", "--no-edit", "-m", "1", "HEAD");
  const takenBack = await git("rev-parse", "HEAD");
  await git("update-ref", "refs/remotes/origin/main", takenBack);
  await git("checkout", "--quiet", "-b", "factory/issue-12");
  const check = async () => {
    await commit("card 12");
    return await checkOnce({
      copy,
      available: { kits: [], extensions: [] },
      base: "main",
      card: 12,
      onActivity: () => undefined,
    });
  };
  const bringBack = () => git("revert", "--no-edit", takenBack);
  return { copy, git, write, commit, check, bringBack };
}

test("a record main had before, brought back by a revert, passes", async (t) => {
  const { check, bringBack } = await project(t);
  await bringBack();
  assert.equal((await check()).report, "");
});

test("also when the card adds to it", async (t) => {
  const { copy, check, bringBack } = await project(t);
  await bringBack();
  appendFileSync(join(copy, OLD), "Brought back by card 12.\n");
  assert.equal((await check()).report, "");
});

test("a new record under another card's number is refused", async (t) => {
  const { write, check } = await project(t);
  write("factory/runs/issue-7-again.md", "New.\n");
  assert.match((await check()).report, /issue-7-again\.md/);
});

test("a record main never had, only an unmerged branch, is refused", async (t) => {
  const { git, write, commit, check } = await project(t);
  await git("checkout", "--quiet", "-b", "unmerged");
  write("factory/runs/issue-9.md", "Card 9.\n");
  await commit("card 9");
  await git("checkout", "--quiet", "factory/issue-12");
  await git("checkout", "unmerged", "--", "factory/runs/issue-9.md");
  assert.match((await check()).report, /issue-9\.md/);
});

test("a new record under the card's own number passes", async (t) => {
  const { write, check } = await project(t);
  write("factory/runs/issue-12.md", "Card 12.\n");
  assert.equal((await check()).report, "");
});
