import assert from "node:assert/strict";
import { test } from "node:test";

import { designRoots, partOfDoc } from "../src/index.ts";

// The six parts Kobble's Docs page sorts a project's docs/ into.

test("each folder of the knowledge base has its part", () => {
  const roots = designRoots(["docs/reference/ui/index.md"]);
  const part = (path: string) => partOfDoc(path, roots);
  assert.equal(part("reference/ui/components/button"), "design");
  assert.equal(part("reference/features/factory/merging"), "features");
  assert.equal(part("reference/lessons/index"), "lessons");
  assert.equal(part("reference/plugs-and-slots"), "built");
  assert.equal(part("explanation/index"), "built");
  assert.equal(part("how-to/make-a-release"), "guides");
  assert.equal(part("tutorials/first-change"), "guides");
  assert.equal(part("decisions/0001-one"), "decisions");
});

test("a folder nobody knows is under How it's built, so nothing is hidden", () => {
  assert.equal(partOfDoc("runbooks/night", []), "built");
  assert.equal(partOfDoc("index", []), "built");
});

test("Design follows the design pages the factory names", () => {
  const roots = designRoots([
    "docs/brand/colours.md",
    "docs/design-system.md",
    "packages/web/src/index.css",
  ]);
  assert.equal(partOfDoc("brand/logo", roots), "design");
  assert.equal(partOfDoc("design-system", roots), "design");
  assert.equal(partOfDoc("design-systems-we-left", roots), "built");
});

test("without design pages the usual folder is Design", () => {
  assert.equal(partOfDoc("reference/ui/index", designRoots([])), "design");
});
