import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { expoApp } from "../src/index.ts";

// The phone starter's version checks (scripts/check-versions.cjs), against
// stand-ins for Expo's two programs: what Expo would say online is set per
// test, so a small release of Expo is made up here.

const GIT = process.platform === "win32" ? "git.exe" : "git";

type Behind = {
  packageName: string;
  packageType: string;
  expectedVersionOrRange: string;
  actualVersion: string;
};

const behind = (name: string, expected: string, actual: string): Behind => ({
  packageName: name,
  packageType: "dependencies",
  expectedVersionOrRange: expected,
  actualVersion: actual,
});

const SMALL = [
  behind("expo-router", "~58.1.2", "58.0.34"),
  behind("react-native", "0.88.2", "0.88.1"),
  behind("react-native-screens", "~4.31.0", "4.30.1"),
];

// Expo's `install --check --json`: what it expects, less what package.json
// has as expected already; "offline" answers as a network failure does.
const EXPO_CLI = `
const { readFileSync } = require("node:fs");
const says = JSON.parse(readFileSync("says.json", "utf8"));
if (says === "offline") {
  console.error("TypeError: fetch failed");
  process.exit(1);
}
const file = JSON.parse(readFileSync("package.json", "utf8"));
const dependencies = says.filter(
  (one) => file[one.packageType]?.[one.packageName] !== one.expectedVersionOrRange,
);
console.log("env: load .env");
console.log(JSON.stringify({ dependencies, upToDate: dependencies.length === 0 }, null, 2));
process.exit(dependencies.length === 0 ? 0 : 1);
`;

const EXPO_DOCTOR = `
console.log("version check " + (process.env.EXPO_DOCTOR_SKIP_DEPENDENCY_VERSION_CHECK ? "skipped" : "run"));
`;

function standIn(app: string, name: string, bin: string, code: string): void {
  const folder = join(app, "node_modules", name);
  mkdirSync(join(folder, "bin"), { recursive: true });
  writeFileSync(join(folder, "package.json"), JSON.stringify({ name }));
  writeFileSync(join(folder, "bin", bin), code);
}

const git = (folder: string, ...args: string[]) =>
  execFileSync(GIT, ["-C", folder, ...args], { stdio: "pipe" });

function commit(folder: string): void {
  git(folder, "add", "-A");
  git(folder, "commit", "-qm", "work");
}

// A committed app on main, then a card's branch.
function app(says: Behind[] | "offline"): string {
  // The stand-ins sit above the app, where an `npm install` leaves them be.
  const above = mkdtempSync(join(tmpdir(), "versions-"));
  const folder = join(above, "app");
  mkdirSync(join(folder, "scripts"), { recursive: true });
  copyFileSync(
    join(expoApp.starter ?? "", "scripts", "check-versions.cjs"),
    join(folder, "scripts", "check-versions.cjs"),
  );
  standIn(above, "expo", "cli", EXPO_CLI);
  standIn(above, "expo-doctor", "expo-doctor.js", EXPO_DOCTOR);
  const dependencies = Object.fromEntries(
    (says === "offline" ? SMALL : says).map((one) => [
      one.packageName,
      one.actualVersion,
    ]),
  );
  writeFileSync(
    join(folder, "package.json"),
    JSON.stringify({ name: "shop", version: "1.0.0", dependencies }),
  );
  writeFileSync(join(folder, "says.json"), JSON.stringify(says));
  writeFileSync(join(folder, ".gitignore"), "node_modules/\n");
  git(folder, "init", "-qb", "main");
  git(folder, "config", "user.email", "acme@example.com");
  git(folder, "config", "user.name", "Acme");
  commit(folder);
  git(folder, "checkout", "-qb", "factory/issue-1");
  return folder;
}

function run(folder: string, ...args: string[]) {
  const done = spawnSync(
    process.execPath,
    [join(folder, "scripts", "check-versions.cjs"), ...args],
    { cwd: folder, encoding: "utf8" },
  );
  return { status: done.status, output: done.stdout + done.stderr };
}

function changeScreen(folder: string): void {
  writeFileSync(join(folder, "screen.tsx"), "export default null;\n");
  commit(folder);
}

function editPackageFile(
  folder: string,
  edit: (data: Record<string, unknown>) => void,
): void {
  const file = join(folder, "package.json");
  const data = JSON.parse(readFileSync(file, "utf8")) as Record<
    string,
    unknown
  >;
  edit(data);
  writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
}

function changePackages(folder: string): void {
  editPackageFile(folder, (data) => {
    data.devDependencies = { "acme-lib": "1.0.0" };
  });
}

test("a card that changes only a screen passes, and the newer releases are said", () => {
  const folder = app(SMALL);
  changeScreen(folder);
  const versions = run(folder);
  assert.equal(versions.status, 0, versions.output);
  assert.match(versions.output, /expo-router 58\.0\.34 .*~58\.1\.2/);
  assert.match(versions.output, /versions:fit/);
  const doctor = run(folder, "doctor");
  assert.equal(doctor.status, 0);
  assert.match(doctor.output, /version check skipped/);
});

test("a card that changes a package is checked in full, committed or not", () => {
  const folder = app(SMALL);
  changePackages(folder);
  assert.equal(run(folder).status, 1);
  assert.match(run(folder, "doctor").output, /version check run/);
  commit(folder);
  assert.equal(run(folder).status, 1);
});

test("whatever names packages in package.json counts", () => {
  for (const [key, value] of [
    ["dependencies", {}],
    ["peerDependencies", { "acme-lib": "1" }],
    ["optionalDependencies", { "acme-lib": "1" }],
    ["overrides", { "acme-lib": "1" }],
    ["expo", { install: { exclude: ["acme-lib"] } }],
  ] as const) {
    const folder = app(SMALL);
    editPackageFile(folder, (data) => {
      data[key] = value;
    });
    commit(folder);
    assert.equal(run(folder).status, 1, key);
  }
});

// What the upgrade does to an existing app: package.json differs, no package.
test("a change to the scripts alone touches no package", () => {
  const folder = app(SMALL);
  editPackageFile(folder, (data) => {
    data.scripts = { "deps:check": "node scripts/check-versions.cjs" };
  });
  for (const committed of [false, true]) {
    if (committed) commit(folder);
    const versions = run(folder);
    assert.equal(versions.status, 0, versions.output);
    assert.match(run(folder, "doctor").output, /version check skipped/);
  }
});

test("a change to the lock file counts like one to package.json", () => {
  const folder = app(SMALL);
  writeFileSync(join(folder, "package-lock.json"), "{}");
  assert.equal(run(folder).status, 1);
});

test("a package from another Expo version fails, whatever the card changes", () => {
  for (const other of [
    behind("expo-linking", "~58.0.18", "57.0.4"),
    behind("react-native", "0.88.2", "0.87.3"),
  ]) {
    const folder = app([other]);
    changeScreen(folder);
    const untouched = run(folder);
    assert.equal(untouched.status, 1, untouched.output);
    assert.match(untouched.output, /another Expo version/);
    changePackages(folder);
    assert.equal(run(folder).status, 1);
  }
});

test("up to date passes; a check that cannot run fails", () => {
  assert.equal(run(app([])).status, 0);
  const offline = run(app("offline"));
  assert.equal(offline.status, 1);
  assert.match(offline.output, /fetch failed/);
});

test("without git there is no change to see: newer releases are only said", () => {
  const folder = app(SMALL);
  rmSync(join(folder, ".git"), { recursive: true });
  assert.equal(run(folder).status, 0);
});

// `npm run versions:fit`, as making an app runs it.
function fit(folder: string) {
  const file = join(folder, "package.json");
  const data = JSON.parse(readFileSync(file, "utf8")) as Record<
    string,
    unknown
  >;
  data.scripts = { "versions:fit": "node scripts/check-versions.cjs fit" };
  writeFileSync(file, JSON.stringify(data));
  const npm = process.env.npm_execpath;
  assert.ok(npm, "run the tests with npm");
  const done = spawnSync(process.execPath, [npm, "run", "versions:fit"], {
    cwd: folder,
    encoding: "utf8",
    env: { ...process.env, npm_config_offline: "true" },
  });
  return { status: done.status, output: done.stdout + done.stderr };
}

const packagesOf = (folder: string) =>
  (
    JSON.parse(readFileSync(join(folder, "package.json"), "utf8")) as {
      dependencies: Record<string, string>;
    }
  ).dependencies;

test("fitting a new app without internet keeps the starter's versions and goes on", () => {
  const folder = app("offline");
  const made = fit(folder);
  assert.equal(made.status, 0, made.output);
  assert.match(made.output, /stay as the starter has them/);
  assert.equal(packagesOf(folder)["react-native"], "0.88.1");
});

test("a fit whose install fails puts package.json back and goes on", () => {
  const folder = app([behind("@acme/none", "~1.0.1", "1.0.0")]);
  const made = fit(folder);
  assert.equal(made.status, 0, made.output);
  assert.equal(packagesOf(folder)["@acme/none"], "1.0.0");
});

test("fitting writes the versions Expo expects and installs them", () => {
  const local = mkdtempSync(join(tmpdir(), "acme-lib-"));
  writeFileSync(
    join(local, "package.json"),
    JSON.stringify({ name: "acme-lib", version: "1.0.1" }),
  );
  const folder = app([behind("acme-lib", `file:${local}`, "1.0.0")]);
  const made = fit(folder);
  assert.equal(made.status, 0, made.output);
  assert.equal(packagesOf(folder)["acme-lib"], `file:${local}`);
  assert.equal(run(folder).status, 0);
});
