import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";

import { GIT } from "@software-factory/knowledge-base";

// The demo project `npm run` programs start on (scripts/make-environment.ts)
// has the skills and guides a real project has, committed with it, so the
// builder's copy of it can read the factory's guide (board.md) and a card
// built there can reach Review. In it and in its copies `npx software-factory`
// runs the code that made it, not a release.

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

const parent = mkdtempSync(join(tmpdir(), "make-environment-"));
const folder = join(parent, "project");

before(() => {
  execFileSync(
    process.execPath,
    [
      "--experimental-strip-types",
      "--disable-warning=ExperimentalWarning",
      join(repo, "scripts", "make-environment.ts"),
      folder,
    ],
    { cwd: repo, stdio: "ignore" },
  );
});

after(() => {
  rmSync(parent, { recursive: true, force: true });
});

const git = (at: string, ...args: string[]) =>
  execFileSync(GIT, ["-C", at, ...args], { encoding: "utf8" });

test("the demo project is made with the skills and guides in place, in the first commit", () => {
  const committed = git(folder, "ls-files").split("\n");
  for (const agent of [".claude", ".agents"]) {
    assert.ok(existsSync(join(folder, agent, "skills", "factory", "board.md")));
    assert.ok(committed.includes(`${agent}/skills/factory/board.md`));
    assert.ok(committed.includes(`${agent}/skills/build/SKILL.md`));
  }
});

// What `npx` finds in a folder, without what `npm run` tells its own
// processes (their PATH holds this checkout's release of the command).
function npx(at: string, ...args: string[]): string {
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([name]) => !name.startsWith("npm_")),
  );
  return execFileSync(
    join(dirname(process.execPath), "npx"),
    ["--no-install", ...args],
    {
      cwd: at,
      env,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    },
  ).trim();
}

test("`npx software-factory` in the demo and its card copies runs this checkout's code, and git shows none of it", () => {
  const source = join(repo, "packages/server/bin/software-factory.ts");
  const copy = join(`${folder}-factory-copies`, "card-1");
  git(folder, "worktree", "add", "--quiet", "-b", "factory/issue-1", copy);
  // A card copy, and a product in it that has a package.json of its own.
  for (const at of [folder, copy, join(copy, "shop")]) {
    const found = npx(at, "-c", "command -v software-factory");
    assert.equal(realpathSync(found), realpathSync(source), at);
  }
  // And it runs from there.
  assert.equal(
    npx(join(copy, "shop"), "software-factory", "--version"),
    execFileSync(process.execPath, [source, "--version"], {
      encoding: "utf8",
    }).trim(),
  );
  for (const at of [folder, copy]) {
    assert.doesNotMatch(git(at, "status", "--porcelain"), /node_modules/, at);
  }
});
