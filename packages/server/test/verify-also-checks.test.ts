import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { run } from "@software-factory/core";

import {
  checksAgain,
  checksFor,
} from "../src/extensions/factory/builder/checks.ts";
import { reportOf } from "../src/extensions/factory/builder/check-report.ts";
import { uncheckedReason } from "../src/extensions/factory/builder/no-checks.ts";
import { checkFormatHere, verifyHere } from "../src/verify-command.ts";
import { factoryWithProducts, kit, said } from "./products-stage.ts";

// The push hook and `software-factory verify` run a product's command for a
// change in a folder it also checks (`alsoChecks`): a shared package no
// product holds still gets checked. The factory's builder reads it the same.

function alsoChecking(folders: string[]) {
  const { project, app } = factoryWithProducts();
  const file = join(app, "product.json");
  const product = JSON.parse(readFileSync(file, "utf8")) as object;
  writeFileSync(file, JSON.stringify({ ...product, alsoChecks: folders }));
  // The builder checks only the products whose kit the company uses.
  const companyFile = join(project, "factory", "factory.json");
  const company = JSON.parse(readFileSync(companyFile, "utf8")) as object;
  writeFileSync(companyFile, JSON.stringify({ ...company, kits: [kit.id] }));
  return project;
}

test("verify runs a product's command for a file in a folder it also checks", async () => {
  const project = alsoChecking(["shared"]);
  const run = (files: string[]) =>
    said((out, shell) => verifyHere(project, files, [kit], out, shell));
  assert.deepEqual((await run(["shared/words.ts"])).ran, [
    "app: npm run verify",
  ]);
  // Once, with a file in the product too.
  assert.deepEqual((await run(["shared/words.ts", "app/page.ts"])).ran, [
    "app: npm run verify",
  ]);
  // Not a folder that only starts with the same letters.
  assert.deepEqual((await run(["shared-notes/a.md"])).ran, []);
});

test("the builder checks a product for a change in what it also checks", () => {
  const project = alsoChecking(["shared", "package.json"]);
  const available = { kits: [kit], extensions: [] };
  const checks = (file: string) => checksFor(project, available, [file]);
  for (const file of ["shared/words.ts", "package.json"]) {
    assert.deepEqual(
      checks(file).map((check) => check.name),
      ["app"],
    );
    assert.equal(uncheckedReason(project, available, [file]), null);
  }
  assert.deepEqual(checks("shared-notes/a.md"), []);
  // A fix in a shared folder after a red round runs the passed check again.
  const all = checks("shared/words.ts");
  assert.deepEqual(checksAgain(project, all, [], ["shared/words.ts"]), all);
});

// A backend's list a page's test reads by its path, with nothing set up.
async function reading() {
  const project = alsoChecking([]);
  const write = (path: string, text: string) => {
    writeFileSync(join(project, path), text);
  };
  write("server/codes.json", "[]");
  write("server/other.json", "[]");
  mkdirSync(join(project, "app", "test"));
  write(
    "app/test/words.test.ts",
    `read(join(import.meta.dirname, "../../server/codes.json"));`,
  );
  await run("git", ["init", "--quiet", project]);
  return project;
}

test("a product is checked when a file it reads in another's folder changed, and it is said why", async () => {
  const project = await reading();
  const available = { kits: [kit], extensions: [] };
  const because = "test/words.test.ts reads server/codes.json, which changed";
  const checks = (file: string) => checksFor(project, available, [file]);
  const found = checks("server/codes.json").find(({ name }) => name === "app");
  assert.equal(found?.because, because);
  assert.match(
    reportOf([{ ...found, ok: false, output: "" }]),
    new RegExp(`Checked too, as ${because}`),
  );
  assert.deepEqual(
    checks("server/other.json").map(({ name }) => name),
    ["server"],
  );

  const pushed = await said((out, shell) =>
    verifyHere(project, ["server/codes.json"], [kit], out, shell),
  );
  assert.ok(pushed.ran.includes("app: npm run verify"));
  assert.match(pushed.said, new RegExp(`app is checked too: ${because}`));
  // Its own files are as they were: nothing to format.
  const format = await said((out, shell) =>
    checkFormatHere(project, ["server/codes.json"], out, shell),
  );
  assert.deepEqual(format.ran, []);
});

test("a fix in what a passed product reads runs its check again", async () => {
  const project = await reading();
  const available = { kits: [kit], extensions: [] };
  const all = checksFor(project, available, ["app/page.ts"]);
  assert.equal(all[0]?.because, undefined);
  assert.deepEqual(checksAgain(project, all, [], ["server/codes.json"]), all);
  assert.deepEqual(checksAgain(project, all, [], ["server/other.json"]), []);
});
