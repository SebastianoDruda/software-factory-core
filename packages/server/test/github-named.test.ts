import assert from "node:assert/strict";
import { existsSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  carryOver,
  githubNamed,
  KEY,
} from "../../../scripts/demo-case/github-named.ts";
import { trialValue } from "../src/trial-values.ts";

test("a GitHub project named the old way is carried over once", () => {
  const project = mkdtempSync(join(tmpdir(), "named-"));
  const home = mkdtempSync(join(tmpdir(), "named-home-"));
  const before = join(home, "real-github.json");
  writeFileSync(before, JSON.stringify({ repository: "ada/trial", board: 3 }));
  carryOver(project, before, home);
  assert.equal(trialValue(project, "server", KEY, home), "ada/trial:3");
  assert.equal(existsSync(before), true, "the owner's file stays");

  // A later file never replaces what is set up.
  writeFileSync(before, JSON.stringify({ repository: "ada/other", board: 1 }));
  carryOver(project, before, home);
  assert.equal(trialValue(project, "server", KEY, home), "ada/trial:3");
  assert.equal(githubNamed(project, home, before), "ada/trial:3");
});
