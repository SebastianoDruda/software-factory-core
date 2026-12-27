import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { kitLogsSaid } from "../src/upgrade/kit-logs.ts";
import { MIGRATIONS } from "../src/upgrade/migrations.ts";

// 0.16.11: a product whose lint lets a bare console.log through is told, in a
// line, what to add; the upgrade changes nothing, so no check turns red.

function rootWith(configs: Record<string, string | null>): string {
  const project = mkdtempSync(join(tmpdir(), "upgrade-logs-"));
  const root = join(project, "factory");
  mkdirSync(root, { recursive: true });
  writeFileSync(
    join(root, "factory.json"),
    JSON.stringify({ name: "Acme", products: Object.keys(configs) }),
  );
  for (const [product, config] of Object.entries(configs)) {
    mkdirSync(join(project, product), { recursive: true });
    if (config !== null)
      writeFileSync(join(project, product, "eslint.config.mjs"), config);
  }
  return root;
}

test("the migration is part of 0.16.11", () => {
  assert.ok(
    MIGRATIONS.some((m) => m.version === "0.16.11" && m.run === kitLogsSaid),
  );
});

test("a lint without no-console is suggested, and nothing is changed", () => {
  const said = kitLogsSaid({
    root: rootWith({
      shop: "export default [];",
      site: 'export default [{ rules: { "no-console": "error" } }];',
      notes: null,
    }),
  });
  assert.deepEqual(said.done, []);
  assert.equal(said.left.length, 1);
  assert.match(said.left[0] ?? "", /\(shop\): .*no-console/);
});

test("a factory whose lints already refuse it hears nothing", () => {
  const root = rootWith({ shop: '"no-console": "error"' });
  assert.deepEqual(kitLogsSaid({ root }), { done: [], left: [] });
});
