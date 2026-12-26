import assert from "node:assert/strict";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { expoVersionChecks } from "../src/upgrade/expo-versions.ts";
import { MIGRATIONS } from "../src/upgrade/migrations.ts";

// 0.16.8: a phone app's version checks no longer turn red with every small
// release of Expo. Scripts still as the starter wrote them are changed;
// others are the team's, so the upgrade says what to change.

const AS_MADE = {
  "deps:check": "expo install --check --npm",
  doctor: "expo-doctor",
};
const NOW = {
  "deps:check": "node scripts/check-versions.cjs",
  doctor: "node scripts/check-versions.cjs doctor",
  "versions:fit": "node scripts/check-versions.cjs fit",
};
const QUIET = { done: [], left: [] };

// A project whose product in app/ has the given scripts.
function project(scripts: Record<string, string>) {
  const folder = mkdtempSync(join(tmpdir(), "upgrade-expo-"));
  const root = join(folder, "factory");
  const app = join(folder, "app");
  mkdirSync(root, { recursive: true });
  mkdirSync(app);
  writeFileSync(
    join(app, "package.json"),
    `${JSON.stringify({ name: "shop", scripts }, null, 2)}\n`,
  );
  writeFileSync(
    join(root, "factory.json"),
    JSON.stringify({ name: "Acme", products: ["app"] }),
  );
  const script = join(app, "scripts", "check-versions.cjs");
  const scriptsNow = () =>
    (
      JSON.parse(readFileSync(join(app, "package.json"), "utf8")) as {
        scripts: Record<string, string>;
      }
    ).scripts;
  return { root, app, script, scriptsNow };
}

test("the migration is part of 0.16.8", () => {
  assert.ok(
    MIGRATIONS.some(
      (m) => m.version === "0.16.8" && m.run === expoVersionChecks,
    ),
  );
});

test("scripts as the starter wrote them get the new check, once", () => {
  const { root, script, scriptsNow } = project({ ...AS_MADE, test: "jest" });
  const first = expoVersionChecks({ root });
  assert.equal(first.done.length, 1);
  assert.deepEqual(first.left, []);
  assert.deepEqual(scriptsNow(), { ...NOW, test: "jest" });
  assert.ok(existsSync(script));
  assert.deepEqual(expoVersionChecks({ root }), QUIET);
});

test("a changed script stays, and the upgrade says what to change", () => {
  const own = "expo-doctor --verbose";
  const { root, scriptsNow } = project({ ...AS_MADE, doctor: own });
  const { done, left } = expoVersionChecks({ root });
  assert.equal(done.length, 1);
  assert.equal(scriptsNow().doctor, own);
  assert.equal(scriptsNow()["deps:check"], NOW["deps:check"]);
  assert.equal(left.length, 1);
  assert.match(left[0] ?? "", /app.*node scripts\/check-versions\.cjs doctor/);
  assert.doesNotMatch(left[0] ?? "", /\n/);
});

test("a script of the team's own where ours would go is left alone", () => {
  const { root, script, scriptsNow } = project(AS_MADE);
  mkdirSync(join(script, ".."));
  writeFileSync(script, "// ours\n");
  const { done, left } = expoVersionChecks({ root });
  assert.deepEqual(done, []);
  assert.equal(left.length, 1);
  assert.deepEqual(scriptsNow(), AS_MADE);
  assert.equal(readFileSync(script, "utf8"), "// ours\n");
});

test("a product without Expo's checks: nothing", () => {
  const { root, script } = project({ test: "jest" });
  assert.deepEqual(expoVersionChecks({ root }), QUIET);
  assert.ok(!existsSync(script));
});
