import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";

import { run } from "@software-factory/core";
import { pastMainFailures } from "../src/extensions/factory/builder/main-fails.ts";
import type { CheckResult } from "../src/extensions/factory/builder/checks.ts";
import {
  checksOfParts,
  whatFailed,
} from "../src/extensions/factory/builder/failed-only.ts";
import { available, project } from "./builder-stage.ts";

// What failed in a red run, small enough to run again alone: on main, and on
// each card of a red group.

const COMMANDS = {
  verify: "npm run verify",
  testFile: "npm run test:file -- {file}",
  quick: [
    { name: "dead code", command: "dead-code" },
    { name: "records", command: "records" },
  ],
};

async function copyWith(...files: string[]) {
  const { copy } = await project(COMMANDS);
  const made = await copy("card-2");
  await made.prepareSharedBranch("factory/issue-2");
  const { path } = made;
  writeFileSync(join(path, "app", "README.test.ts"), "");
  for (const file of files) {
    mkdirSync(dirname(join(path, file)), { recursive: true });
    writeFileSync(join(path, file), "");
  }
  return path;
}

const verifyRed = (copy: string, output: string): CheckResult => ({
  name: "App",
  folder: join(copy, "app"),
  command: "npm run verify",
  ok: false,
  output,
});

// Which small checks fail, and with what words.
const small = (copy: string, red: Record<string, string>) => ({
  copy,
  available,
  runIn: (_folder: string, checks: { name: string; command: string }[]) =>
    Promise.resolve({
      passed: false,
      report: "",
      results: checks.map((one) => ({
        ...one,
        folder: join(copy, "app"),
        ok: red[one.command] === undefined,
        output: red[one.command] ?? "",
      })),
    }),
});

const TEST_RED = [
  "test at test/price.test.ts:3:1",
  "✖ the price (2ms)",
  "ℹ fail 1",
].join("\n");

test("only tests failed: their files alone", async () => {
  const copy = await copyWith("app/test/price.test.ts");
  const failed = await whatFailed(small(copy, {}), [verifyRed(copy, TEST_RED)]);
  assert.deepEqual(failed.what, ["Tests: price.test.ts"]);
  assert.equal(failed.complete && failed.narrow, true);
  const [check] = checksOfParts(copy, available, failed.parts);
  assert.equal(
    check?.command,
    `npm run test:file -- "${join(copy, "app/test/price.test.ts")}"`,
  );
});

test("a test file the copy does not have is not run there", async () => {
  const copy = await copyWith("app/test/price.test.ts");
  const part = (...files: string[]) => ({
    name: "App: tests that failed",
    folder: "app",
    command: "test {file}",
    files,
  });
  const checks = checksOfParts(copy, available, [
    part("app/test/price.test.ts", "app/test/other.test.ts"),
    part("app/test/other.test.ts"),
  ]);
  assert.deepEqual(
    checks.map((one) => one.command),
    [`test "${join(copy, "app/test/price.test.ts")}"`],
  );
});

test("a small check failed: that one alone, with the file it names", async () => {
  const copy = await copyWith("app/src/old.ts");
  const said = "Unused files (1)\nsrc/old.ts";
  const failed = await whatFailed(small(copy, { "dead-code": said }), [
    verifyRed(copy, `✘ deadcode failed\n${said}`),
  ]);
  assert.deepEqual(failed.what, ["Dead code: old.ts"]);
  assert.deepEqual(
    failed.parts.map((one) => one.command),
    ["dead-code"],
  );
  assert.equal(failed.complete && failed.narrow, true);
});

test("nothing smaller is known: the whole check, as before", async () => {
  const copy = await copyWith();
  const failed = await whatFailed(small(copy, {}), [
    verifyRed(copy, "error: the build broke"),
  ]);
  assert.equal(failed.narrow, false);
  assert.deepEqual(failed.what, ["App"]);
  assert.deepEqual(
    failed.parts.map((one) => one.command),
    ["npm run verify"],
  );
});

test("more failed than the small checks say: not complete, so main runs it all", async () => {
  const copy = await copyWith("app/src/old.ts", "app/src/lint.ts");
  const said = "src/old.ts";
  const failed = await whatFailed(small(copy, { "dead-code": said }), [
    verifyRed(copy, `${said}\nsrc/lint.ts\n  1:1  error  no`),
  ]);
  assert.equal(failed.complete, false);
});

test("whether main fails too: only the test file that failed runs there", async () => {
  const copy = await copyWith();
  // The test is on main too.
  const git = (...args: string[]) => run("git", ["-C", copy, ...args]);
  await git("add", "app/README.test.ts");
  await git("commit", "--quiet", "-m", "a test");
  await git("push", "--quiet", "origin", "HEAD:main");
  const ran: string[] = [];
  const outcome = await pastMainFailures(
    {
      ...small(copy, {}),
      base: "main",
      changed: [],
      shell: () => Promise.resolve({ ok: true, output: "" }),
      onActivity: () => {},
      runIn: (_folder, checks) => {
        ran.push(...checks.map((one) => one.command));
        return Promise.resolve({ passed: true, report: "", results: [] });
      },
    },
    {
      passed: false,
      report: "red",
      // A test the card did not change, there on main and on the card.
      results: [
        verifyRed(copy, "✖ x\ntest at README.test.ts:1:1\n✖ x\nℹ fail 1"),
      ],
    },
  );
  assert.equal(outcome.passed, false);
  assert.equal(ran.length, 1);
  assert.match(ran[0] ?? "", /^npm run test:file -- ".*README\.test\.ts"$/);
});
