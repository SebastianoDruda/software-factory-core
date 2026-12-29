import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { templatesFolder } from "@software-factory/skills";

import { testsWhileBuilding } from "../src/upgrade/tests-while-building.ts";

const TEMPLATE_LINE =
  "- `npm run verify` at the top runs every product's `verify`, then the knowledge base's checks.";

const project = (factory: string, top = "") => {
  const root = mkdtempSync(join(tmpdir(), "while-building-"));
  mkdirSync(join(root, "factory"));
  writeFileSync(join(root, "factory", "AGENTS.md"), factory);
  if (top) writeFileSync(join(root, "AGENTS.md"), top);
  const read = (name: string) => readFileSync(join(root, name), "utf8");
  return { root, now: () => read("factory/AGENTS.md"), read };
};

test("an upgrade says after the template's line what runs while building, once", () => {
  const { root, now } = project(`# Ours\n\n${TEMPLATE_LINE}\n- Our rule.\n`);
  const first = testsWhileBuilding(root);
  assert.equal(first.done.length, 1);
  assert.deepEqual(first.left, []);
  assert.match(now(), /checks\.\n- While you build,/);
  assert.match(now(), /verify --near.*before the merge.*\n- Our rule\.\n$/s);
  const once = now();
  assert.deepEqual(testsWhileBuilding(root), { done: [], left: [] });
  assert.equal(now(), once);
});

test("a team's own sentence to run everything is left to the owner, by its file and line", () => {
  const own = "# Ours\n\nRun `npm run verify` before you finish.\n";
  const { root, read } = project("# Factory\n", own);
  const said = testsWhileBuilding(root);
  assert.deepEqual(said.done, []);
  assert.equal(said.left.length, 1);
  assert.match(said.left.join("\n"), /^AGENTS\.md, line 3,/);
  assert.equal(read("AGENTS.md"), own);
});

test("a new project's ground rules say it already", () => {
  const template = readFileSync(join(templatesFolder, "AGENTS.md"), "utf8");
  const { root } = project(template);
  assert.deepEqual(testsWhileBuilding(root), { done: [], left: [] });
});
