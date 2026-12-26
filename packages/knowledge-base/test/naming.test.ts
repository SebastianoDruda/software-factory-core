import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

import { pagesNaming } from "../src/index.ts";

function project(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "naming-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

const FILES = {
  "app/package.json": "{}",
  "app/src/features/map/provider.ts": "",
  "app/src/features/map/view.ts": "",
  "app/BLUEPRINT.md": "The map is in `src/features/map/`.\n",
  "docs/index.md": "Start.\n",
  "docs/privacy.md": "Maps come from `app/src/features/map/provider.ts`.\n",
  "docs/broad.md": "All of it is in `app/src/` and `app/`.\n",
  "docs/other.md": "See `app/src/features/map/view.ts`.\n",
  "docs/decisions/0001-maps.md": "`app/src/features/map/provider.ts`\n",
  "docs/sources/talk.md": "`app/src/features/map/provider.ts`\n",
  "factory/runs/issue-1.md": "`app/src/features/map/provider.ts`\n",
  "factory/kobble/explorations/X-1/plan.md":
    "`app/src/features/map/provider.ts`\n",
  "factory/memory/maps.md": "`app/src/features/map/provider.ts` costs.\n",
  ".claude/skills/a/SKILL.md": "`app/src/features/map/provider.ts`\n",
};

test("the pages that name a changed file, closest first; history, decisions, sources and top folders are left out", () => {
  const root = project(FILES);
  assert.deepEqual(pagesNaming(root, ["app/src/features/map/provider.ts"]), [
    "docs/privacy.md",
    "factory/memory/maps.md",
    "app/BLUEPRINT.md",
  ]);
});

test("a deleted or moved file still finds the pages that name it", () => {
  const root = project({
    "app/package.json": "{}",
    "app/src/new.ts": "",
    "docs/index.md": "The old one is `app/src/legacy/old.ts`.\n",
  });
  assert.deepEqual(pagesNaming(root, ["app/src/legacy/old.ts"]), [
    "docs/index.md",
  ]);
});

test("a page names a file beside it or at the root without a folder", () => {
  const root = project({
    "start.mjs": "",
    "app/package.json": "{}",
    "app/start.mjs": "",
    "README.md": "`start.mjs` starts it.\n",
    "app/BLUEPRINT.md": "`start.mjs` starts the app.\n",
  });
  assert.deepEqual(pagesNaming(root, ["start.mjs"]), ["README.md"]);
});

test("changed pages, runs and lock files name nothing; at most the limit", () => {
  const root = project(FILES);
  assert.deepEqual(
    pagesNaming(root, [
      "docs/privacy.md",
      "factory/runs/issue-1.md",
      "app/package-lock.json",
    ]),
    [],
  );
  assert.equal(
    pagesNaming(root, ["app/src/features/map/provider.ts"], 1).length,
    1,
  );
});
