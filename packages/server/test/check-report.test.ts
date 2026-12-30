// What a failed check said reaches Bolt whole: where the report has no room
// for it, it says how much it left out and which file holds all of it.

import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { shownOutput } from "../src/extensions/factory/builder/check-report.ts";
import { runChecks } from "../src/extensions/factory/builder/run-checks.ts";

const lines = (n: number, say: (n: number) => string) =>
  Array.from({ length: n }, (_, at) => say(at + 1));

// 45 failing lines, a third failure between them and the last 30.
const LONG = [
  ...lines(45, (n) => `✖ order ${String(n)} arrives`),
  "✖ an order over 100 ships free",
  ...lines(40, (n) => `    at step ${String(n)}`),
].join("\n");

async function ran(output: string) {
  const copy = mkdtempSync(join(tmpdir(), "report-"));
  const check = { name: "Till: unit tests", folder: copy, command: "t" };
  const outcome = await runChecks(copy, [check], () =>
    Promise.resolve({ ok: false, output }),
  );
  return { copy, report: outcome.report };
}

test("a report that leaves lines out says how many, and names a file with all of them", async () => {
  const { copy, report } = await ran(LONG);
  const file = "factory/scratch/check-output/till-unit-tests.txt";
  assert.doesNotMatch(report, /ships free/);
  // 86 lines: 40 failing ones and the last 30 are shown.
  assert.ok(
    report.includes(`… 16 more lines left out; the full output is in ${file}`),
    report,
  );
  assert.equal(readFileSync(join(copy, file), "utf8"), LONG);
});

test("a short failure's report says nothing about lines left out", async () => {
  const { report } = await ran("✖ one\n  it broke\n");
  assert.equal(
    report,
    "### Till: unit tests: `t` failed\n\n```\n✖ one\n  it broke\n```",
  );
});

test("without a file, the report says only how much was cut", () => {
  const shown = shownOutput(lines(31, (n) => `line ${String(n)}`).join("\n"));
  assert.equal(shown.split("\n")[0], "… 1 more line left out");
});
