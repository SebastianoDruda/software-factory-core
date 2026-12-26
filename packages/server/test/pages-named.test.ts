import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

import { run } from "@software-factory/core";

import { pagesFact } from "../src/extensions/factory/builder/pages-fact.ts";
import { pagesForChange } from "../src/pages-named.ts";

test("the pages that name what a branch changed: committed, moved and new files; the step is told them", async () => {
  const root = mkdtempSync(join(tmpdir(), "named-"));
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  const git = (...args: string[]) =>
    run("git", [
      "-C",
      root,
      "-c",
      "user.name=t",
      "-c",
      "user.email=t@t",
      ...args,
    ]);
  write("src/map/provider.ts", "old maps\n");
  write("docs/index.md", "Maps: `src/map/provider.ts`.\n");
  write("docs/cost.md", "Tiles: `src/map/tiles.ts`.\n");
  await run("git", ["init", "--quiet", "-b", "main", root]);
  await git("add", ".");
  await git("commit", "--quiet", "-m", "start");
  await git("update-ref", "refs/remotes/origin/main", "HEAD");

  // Nothing changed yet: Build is told how to ask, Try it nothing.
  assert.deepEqual(pagesForChange(root), []);
  assert.match(pagesFact(root, "build"), /check-docs --changed/);
  assert.equal(pagesFact(root, "try"), "");

  await git("switch", "--quiet", "-c", "factory/issue-1");
  rmSync(join(root, "src/map/provider.ts"));
  write("src/map/other-provider.ts", "new maps\n");
  await git("add", "-A");
  await git("commit", "--quiet", "-m", "move");
  write("src/map/tiles.ts", "not committed\n");
  assert.deepEqual(pagesForChange(root), ["docs/cost.md", "docs/index.md"]);
  assert.match(pagesFact(root, "try"), /- `docs\/index\.md`/);
});
