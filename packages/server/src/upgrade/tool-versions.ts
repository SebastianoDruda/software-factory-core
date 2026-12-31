// Every upgrade brings the project's Playwright to the one version of the
// tool set (tool-set.ts), in the package.json of the project and of each
// product that names it, and installs it, so the upgrade's checks run with
// it: they decide whether the project takes the new one.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

import { findProducts } from "@software-factory/core";

import { realShell, type Shell } from "../checks/shell.ts";
import { bringTestBrowser } from "../test-browser.ts";
import { TOOL_SET } from "../tool-set.ts";

const PLAYWRIGHT = ["@playwright/test", "playwright", "playwright-core"];
const SECTIONS = ["dependencies", "devDependencies", "optionalDependencies"];

type Said = { done: string[]; left: string[] };
type PackageFile = Record<string, Record<string, string> | undefined>;

export async function toolVersions(
  { project, root }: { project: string; root: string },
  shell: Shell = realShell,
): Promise<Said> {
  const folders = [
    project,
    ...findProducts(root).products.map((p) => p.folder),
  ];
  const changed = [...new Set(folders.map((one) => resolve(one)))].filter(
    versionSet,
  );
  if (changed.length === 0) return { done: [], left: [] };
  const homes = new Set(changed.map((one) => lockAbove(one, project)));
  for (const home of homes) {
    const ran = await installed(home, shell);
    if (!ran.ok)
      return {
        done: [],
        left: [
          `Playwright is set to ${TOOL_SET.playwright}, the version Kobble was tested with, but installing it in ${home} failed. Run npm install there: ${ran.output.trim().slice(-500)}`,
        ],
      };
  }
  return {
    done: [
      `Playwright is on ${TOOL_SET.playwright}, the version Kobble was tested with.`,
    ],
    left: [],
  };
}

async function installed(home: string, shell: Shell) {
  const ran = await shell(home, "npm install --no-audit --no-fund");
  return ran.ok ? await bringTestBrowser(home, shell, true) : ran;
}

// True when the folder's package.json named another version, now the set's.
function versionSet(folder: string): boolean {
  const file = join(folder, "package.json");
  if (!existsSync(file)) return false;
  const text = readFileSync(file, "utf8");
  const data = JSON.parse(text) as PackageFile;
  let changed = false;
  for (const section of SECTIONS)
    for (const name of PLAYWRIGHT) {
      const listed = data[section];
      const now = listed?.[name];
      if (!listed || now === undefined || now === TOOL_SET.playwright) continue;
      listed[name] = TOOL_SET.playwright;
      changed = true;
    }
  if (!changed) return false;
  // Written with the indentation the file already has.
  const indent = /\n([ \t]+)"/.exec(text)?.[1] ?? "  ";
  writeFileSync(file, `${JSON.stringify(data, null, indent)}\n`);
  return true;
}

// The folder with the lock file the package is installed from: its own, else
// the nearest one above it, up to the project.
function lockAbove(folder: string, project: string): string {
  const top = resolve(project);
  for (let at = folder; at !== top; at = dirname(at)) {
    if (existsSync(join(at, "package-lock.json"))) return at;
    if (dirname(at) === at) return folder;
  }
  return top;
}
