import assert from "node:assert/strict";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

import { run, Workspace } from "../src/index.ts";

// A settings file the project keeps in git is in a copy as the project has
// it, also when an example could make it (#1438).

const git = (folder: string, ...args: string[]) =>
  run("git", ["-C", folder, ...args]);

function write(folder: string, files: Record<string, string>): void {
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, file)), { recursive: true });
    writeFileSync(join(folder, file), text);
  }
}

async function commit(folder: string, files: Record<string, string>) {
  write(folder, files);
  await git(folder, "add", "--force", "--", ...Object.keys(files));
  await git(folder, "commit", "--quiet", "-m", "x");
}

// A project on an origin of its own, with `files` committed on main.
async function project(files: Record<string, string>) {
  const folder = mkdtempSync(join(tmpdir(), "copy-kept-"));
  const origin = join(folder, "origin.git");
  const source = join(folder, "source");
  await run("git", ["init", "--quiet", "--bare", "-b", "main", origin]);
  await run("git", ["clone", "--quiet", origin, source]);
  await git(source, "config", "user.name", "t");
  await git(source, "config", "user.email", "t@t");
  await git(source, "config", "commit.gpgsign", "false");
  const onMain = async (more: Record<string, string>) => {
    await commit(source, more);
    await git(source, "push", "--quiet", "origin", "HEAD:main");
  };
  await onMain(files);
  const copy = new Workspace(
    { source, workspaces: join(folder, "copies"), baseBranch: "main" },
    "builds",
  );
  const read = (file: string) => readFileSync(join(copy.path, file), "utf8");
  return { source, copy, onMain, read };
}

test("a settings file kept in git is in the copy as the project has it, whatever its example says", async () => {
  const { copy, read } = await project({
    ".env": "KEY=project\n",
    "api/.env": "KEY=project-api\n",
    "api/.env.example": "KEY=example\n",
  });
  await copy.prepareReadOnly();
  assert.equal(read(".env"), "KEY=project\n");
  assert.equal(read("api/.env"), "KEY=project-api\n");
  assert.equal(await git(copy.path, "status", "--porcelain"), "");
});

test("a kept settings file removed or changed in the copy is put back as the card's branch has it", async () => {
  const { copy, read } = await project({
    ".env": "KEY=project\n",
    "api/.env": "KEY=project-api\n",
  });
  await copy.prepareSharedBranch("card");
  await commit(copy.path, { ".env": "KEY=card\n" });
  rmSync(join(copy.path, ".env"));
  write(copy.path, { "api/.env": "KEY=not-committed\n" });
  await copy.prepareSharedBranch("card");
  assert.equal(read(".env"), "KEY=card\n");
  assert.equal(read("api/.env"), "KEY=project-api\n");
  assert.equal(await git(copy.path, "status", "--porcelain"), "");
});

test("a settings file not in git is never the owner's, and is made from the example", async () => {
  const { source, copy, read } = await project({
    ".gitignore": ".env\n.env.local\n",
    ".env.example": "KEY=example\n",
  });
  write(source, { ".env": "SECRET=owner\n" });
  await copy.prepareReadOnly();
  assert.equal(read(".env"), "KEY=example\n");
  write(copy.path, { ".env.local": "SECRET=stray\n" });
  rmSync(join(copy.path, ".env"));
  await copy.prepareReadOnly();
  assert.equal(existsSync(join(copy.path, ".env.local")), false);
  assert.equal(read(".env"), "KEY=example\n");
});

test("the newest main is brought into a copy that keeps a settings file in git", async () => {
  const { copy, onMain, read } = await project({ ".env": "KEY=project\n" });
  await copy.prepareSharedBranch("card");
  await commit(copy.path, { "work.txt": "card\n" });
  await onMain({ "news.txt": "main\n" });
  await copy.prepareSharedBranch("card");
  assert.deepEqual(await copy.bringInMain(), []);
  assert.equal(read("news.txt"), "main\n");
  assert.equal(read(".env"), "KEY=project\n");
});

test("while main is merged in, a kept settings file is as the merge has it, and a clashing one is left alone", async () => {
  const { copy, onMain, read } = await project({
    ".env": "KEY=project\n",
    "api/.env": "KEY=project-api\n",
  });
  await copy.prepareSharedBranch("card");
  await commit(copy.path, { ".env": "KEY=card\n" });
  await onMain({ ".env": "KEY=main\n", "api/.env": "KEY=main-api\n" });
  await copy.prepareSharedBranch("card");
  assert.deepEqual(await copy.bringInMain(), [".env"]);
  const clashing = read(".env");
  rmSync(join(copy.path, "api/.env"));
  await copy.prepareSharedBranch("card");
  assert.equal(read("api/.env"), "KEY=main-api\n");
  assert.equal(read(".env"), clashing);
  assert.deepEqual(await copy.clashing(), [".env"]);
});
