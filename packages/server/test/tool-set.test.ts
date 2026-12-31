import assert from "node:assert/strict";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

import { reactWebApp } from "@software-factory/kits";

import type { Shell } from "../src/checks/shell.ts";
import { BROWSER_REPORT, bringTestBrowser } from "../src/test-browser.ts";
import { BROWSERS_SETTING, TOOL_SET, useOwnBrowsers } from "../src/tool-set.ts";
import { toolVersions } from "../src/upgrade/tool-versions.ts";

// One tested version of each tool for every app: the browsers in Kobble's own
// folder, fetched again when they went, and an upgrade that brings each
// product's Playwright to the set's.

const write = (file: string, data: unknown) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
};
const read = (file: string) =>
  JSON.parse(readFileSync(file, "utf8")) as Record<
    string,
    Record<string, string>
  >;
const folder = () => mkdtempSync(join(tmpdir(), "tools-"));

function shellSaying(ok = true, output = "") {
  const ran: { cwd: string; command: string }[] = [];
  const shell: Shell = (cwd, command) => {
    ran.push({ cwd, command });
    return Promise.resolve({ ok, output });
  };
  return { ran, shell };
}

test("the browsers are in Kobble's own folder, unless someone named one", () => {
  const env: NodeJS.ProcessEnv = {};
  useOwnBrowsers(env, "/home/ann/.software-factory");
  assert.equal(
    env[BROWSERS_SETTING],
    join("/home/ann/.software-factory", "browsers"),
  );
  const named = { [BROWSERS_SETTING]: "/elsewhere" };
  useOwnBrowsers(named, "/home/ann/.software-factory");
  assert.equal(named[BROWSERS_SETTING], "/elsewhere");
});

test("Kobble itself and its starter use the set's Playwright", () => {
  const own = read(join(import.meta.dirname, "..", "package.json"));
  assert.equal(own.dependencies?.["playwright-core"], TOOL_SET.playwright);
  const starter = read(join(reactWebApp.starter ?? "", "package.json"));
  assert.equal(
    starter.devDependencies?.["@playwright/test"],
    TOOL_SET.playwright,
  );
});

// Packages with a Playwright that names build 7 of its browsers.
function withPlaywright() {
  const home = folder();
  const modules = join(home, "node_modules");
  write(join(modules, "playwright", "cli.js"), "");
  write(join(modules, "playwright-core", "browsers.json"), {
    browsers: [
      { name: "chromium", revision: "7" },
      { name: "chromium-headless-shell", revision: "7" },
      { name: "webkit", revision: "9" },
    ],
  });
  const browsers = folder();
  const have = (name: string) => {
    write(join(browsers, name, "INSTALLATION_COMPLETE"), "");
  };
  return { home, have, env: { [BROWSERS_SETTING]: browsers } };
}

test("a browser that went is fetched again though the packages stayed", async () => {
  const { home, have, env } = withPlaywright();
  const { ran, shell } = shellSaying();
  have("chromium-7");
  await bringTestBrowser(home, shell, false, env);
  assert.deepEqual(ran, [
    { cwd: home, command: "npx --no-install playwright install chromium" },
  ]);

  // Both are there: nothing runs, but for packages installed just now.
  have("chromium_headless_shell-7");
  await bringTestBrowser(home, shell, false, env);
  assert.equal(ran.length, 1);
  await bringTestBrowser(home, shell, true, env);
  assert.equal(ran.length, 2);
});

test("a product without Playwright fetches no browser", async () => {
  const { ran, shell } = shellSaying();
  const env = { [BROWSERS_SETTING]: folder() };
  assert.ok((await bringTestBrowser(folder(), shell, true, env)).ok);
  assert.equal(ran.length, 0);
});

test("a browser that cannot be fetched says so", async () => {
  const { home, env } = withPlaywright();
  const { shell } = shellSaying(false, "getaddrinfo ENOTFOUND cdn");
  const said = await bringTestBrowser(home, shell, false, env);
  assert.equal(said.ok, false);
  assert.ok(said.output.startsWith(BROWSER_REPORT));
  assert.match(said.output, /ENOTFOUND/);
});

// A project with its lock file on top and a product in app/.
function project(version: string, ownLock = false) {
  const top = folder();
  const root = join(top, "factory");
  const app = join(top, "app");
  write(join(root, "factory.json"), { name: "Acme", products: ["app"] });
  write(join(app, "product.json"), {
    id: "shop",
    name: "Shop",
    kind: "react-web-app",
  });
  write(join(app, "package.json"), {
    devDependencies: { "@playwright/test": version, vite: "7.0.0" },
  });
  write(join(ownLock ? app : top, "package-lock.json"), {});
  return { top, root, app };
}

test("an upgrade brings a product's Playwright to the set's, and installs it", async () => {
  const { top, root, app } = project("^1.50.0");
  const { ran, shell } = shellSaying();
  const said = await toolVersions({ project: top, root }, shell);
  assert.deepEqual(read(join(app, "package.json")).devDependencies, {
    "@playwright/test": TOOL_SET.playwright,
    vite: "7.0.0",
  });
  assert.deepEqual(ran, [
    { cwd: top, command: "npm install --no-audit --no-fund" },
  ]);
  assert.equal(said.done.length, 1);

  // Already on it: nothing is written or installed.
  const again = await toolVersions({ project: top, root }, shell);
  assert.deepEqual(again, { done: [], left: [] });
  assert.equal(ran.length, 1);
});

test("a product with a lock file of its own is installed there; a failure is left to the owner", async () => {
  const { top, root, app } = project("1.50.0", true);
  const { ran, shell } = shellSaying(false, "no network");
  const said = await toolVersions({ project: top, root }, shell);
  assert.equal(ran[0]?.cwd, app);
  assert.deepEqual(said.done, []);
  assert.match(said.left[0] ?? "", /npm install.*no network/);
  assert.ok(existsSync(join(app, "package.json")));
});
