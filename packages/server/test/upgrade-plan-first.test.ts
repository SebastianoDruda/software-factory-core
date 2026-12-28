import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { planFirst } from "../src/upgrade/plan-first.ts";

const project = (text: string) => {
  const root = mkdtempSync(join(tmpdir(), "plan-first-"));
  writeFileSync(join(root, "AGENTS.md"), text);
  return { root, now: () => readFileSync(join(root, "AGENTS.md"), "utf8") };
};

test("an upgrade puts the rule first under the rules, once, and keeps the team's own", () => {
  const { root, now } = project("# Ours\n\n## Rules\n\n- Our own rule.\n");
  assert.equal(planFirst(root).done.length, 1);
  assert.match(now(), /## Rules\n\n- \*\*In a chat, a wish is planned first/);
  assert.match(now(), /build it here/);
  assert.match(now(), /When the factory started you/);
  assert.match(now(), /\n- Our own rule\.\n$/);
  const once = now();
  assert.deepEqual(planFirst(root), { done: [], left: [] });
  assert.equal(now(), once);
});

test("without the rules' heading it goes at the end", () => {
  const { root, now } = project("# Ours\n");
  assert.equal(planFirst(root).done.length, 1);
  assert.match(now(), /^# Ours\n\n- \*\*In a chat, a wish is planned first/);
});
