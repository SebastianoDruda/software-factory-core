import assert from "node:assert/strict";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { putBack, run, snapshotOf, Workspace } from "../src/index.ts";

const BRANCH = "factory/issue-1";

async function project() {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), "snapshot-")));
  const source = join(folder, "app");
  mkdirSync(source);
  const git = (at: string, ...args: string[]) =>
    run("git", ["-C", at, ...args]).then((out) => out.trim());
  await git(source, "init", "--quiet", "--initial-branch=main");
  await git(source, "config", "user.email", "test@example.com");
  await git(source, "config", "user.name", "Test");
  writeFileSync(join(source, "a.txt"), "one");
  await git(source, "add", ".");
  await git(source, "commit", "--quiet", "-m", "Start");
  await run("git", ["clone", "--quiet", "--bare", source, `${source}.git`]);
  await git(source, "remote", "add", "origin", `${source}.git`);
  await git(source, "fetch", "--quiet", "origin");
  const copy = new Workspace(
    { source, workspaces: join(folder, "copies"), baseBranch: "main" },
    "card-1",
  );
  await copy.prepareSharedBranch(BRANCH);
  return { source, copy, git };
}

test("a snapshot leaves the copy as it is, and puts everything back uncommitted", async () => {
  const { copy, git } = await project();
  writeFileSync(join(copy.path, "a.txt"), "two");
  writeFileSync(join(copy.path, "new.txt"), "new");
  const before = await git(copy.path, "status", "--porcelain");
  const made = await snapshotOf(copy.path, "Half done");
  assert.equal(await git(copy.path, "status", "--porcelain"), before);

  await git(copy.path, "reset", "--quiet", "--hard");
  await git(copy.path, "clean", "--quiet", "-fd");
  await putBack(copy.path, made, BRANCH);
  assert.equal(await git(copy.path, "status", "--porcelain"), before);
  assert.equal(readFileSync(join(copy.path, "new.txt"), "utf8"), "new");
});

test("when origin's branch went another way, the copy's uncommitted work is kept on a branch", async () => {
  const { source, copy, git } = await project();
  writeFileSync(join(copy.path, "half.txt"), "half");
  const tip = await git(copy.path, "rev-parse", "HEAD");
  writeFileSync(join(source, "a.txt"), "elsewhere");
  await git(source, "commit", "--quiet", "-am", "Elsewhere");
  await git(source, "push", "--quiet", "origin", `HEAD:refs/heads/${BRANCH}`);

  await copy.prepareSharedBranch(BRANCH);
  assert.equal(readFileSync(join(copy.path, "a.txt"), "utf8"), "elsewhere");
  assert.equal(existsSync(join(copy.path, "half.txt")), false);
  const kept = `${BRANCH}-kept-${tip.slice(0, 7)}`;
  assert.equal(await git(copy.path, "show", `${kept}:half.txt`), "half");
});

// A project that keeps `.env` in git, and a card's copy of it.
async function tracked() {
  const made = await project();
  const { source, copy, git } = made;
  writeFileSync(join(source, ".env"), "PORT=1\n");
  await git(source, "add", ".env");
  await git(source, "commit", "--quiet", "-m", "Keep .env");
  await git(source, "push", "--quiet", "origin", "main");
  await git(copy.path, "reset", "--quiet", "--hard", "origin/main");
  await git(copy.path, "config", "user.email", "test@example.com");
  await git(copy.path, "config", "user.name", "Test");
  const inTree = (tree: string) => git(copy.path, "show", `${tree}:.env`);
  return { ...made, inTree };
}

for (const [how, change] of [
  [
    "deleted",
    (file: string) => {
      rmSync(file);
    },
  ],
  [
    "changed",
    (file: string) => {
      writeFileSync(file, "PORT=2\n");
    },
  ],
] as const)
  test(`a settings file the project keeps in git, ${how} in the copy, is saved as the project has it`, async () => {
    const { copy, git, inTree } = await tracked();
    change(join(copy.path, ".env"));
    writeFileSync(join(copy.path, "a.txt"), "two");
    const before = await git(copy.path, "status", "--porcelain");
    const made = await snapshotOf(copy.path, "Half done");
    assert.equal(await inTree(made), "PORT=1");
    assert.equal(await git(copy.path, "show", `${made}:a.txt`), "two");
    assert.equal(await git(copy.path, "status", "--porcelain"), before);
  });

test("while main is merged in, a settings file is as the merge has it", async () => {
  const { source, copy, git } = await tracked();
  // The card changed one settings file on purpose; main then changed `.env`,
  // added one and removed one.
  writeFileSync(join(source, ".env.old"), "old");
  writeFileSync(join(source, ".env.card"), "1");
  await git(source, "add", ".");
  await git(source, "commit", "--quiet", "-m", "More");
  await git(source, "push", "--quiet", "origin", "main");
  await git(copy.path, "fetch", "--quiet", "origin");
  await git(copy.path, "merge", "--quiet", "origin/main");
  writeFileSync(join(copy.path, ".env.card"), "2");
  await git(copy.path, "commit", "--quiet", "-am", "Card");
  writeFileSync(join(source, ".env"), "PORT=3\n");
  writeFileSync(join(source, ".env.new"), "new");
  await git(source, "rm", "--quiet", ".env.old");
  await git(source, "add", ".");
  await git(source, "commit", "--quiet", "-m", "Main moves on");
  await git(source, "push", "--quiet", "origin", "main");
  await git(copy.path, "fetch", "--quiet", "origin");
  await git(copy.path, "merge", "--quiet", "--no-commit", "origin/main");
  // As a copy prepared again is left: its settings files gone or its own.
  rmSync(join(copy.path, ".env"));
  rmSync(join(copy.path, ".env.new"));
  writeFileSync(join(copy.path, ".env.old"), "mine");
  rmSync(join(copy.path, ".env.card"));

  await copy.commitAll("Merge main");

  const kept = await git(copy.path, "ls-tree", "--name-only", "HEAD");
  assert.equal(await git(copy.path, "show", "HEAD:.env"), "PORT=3");
  assert.equal(await git(copy.path, "show", "HEAD:.env.new"), "new");
  assert.equal(await git(copy.path, "show", "HEAD:.env.card"), "2");
  assert.equal(kept.includes(".env.old"), false);
});
