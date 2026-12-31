// The browser a product's own Playwright tests need: exactly the build its
// Playwright names, so it is fetched with that Playwright, once for all copies
// that use the same one. Asked before every use, because a browser can go
// while the packages stay. Playwright keeps a list of who fetched from a
// folder and clears only what none of them needs, so each copy asks once
// itself, which takes no time when the browser is there.

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

import { findFactory, findProducts } from "@software-factory/core";

import { realShell, type Shell } from "./checks/shell.ts";
import { BROWSERS_SETTING } from "./tool-set.ts";

// How the report of a browser that could not be fetched begins.
export const BROWSER_REPORT = "Fetching the browser for the tests failed:";

const FETCH = "playwright install chromium";

type Installed = { ok: boolean; output: string };
const HERE: Installed = { ok: true, output: "" };

// `asked`: the packages were installed just now, so Playwright is asked even
// when the browser is there.
export async function bringTestBrowser(
  home: string,
  shell: Shell,
  asked: boolean,
  env: NodeJS.ProcessEnv = process.env,
): Promise<Installed> {
  const cli = join(home, "node_modules", "playwright", "cli.js");
  const folder = env[BROWSERS_SETTING];
  if (!folder || !existsSync(cli)) return HERE;
  if (!asked && browsersIn(home, folder)) return HERE;
  const fetched = await shell(home, `npx --no-install ${FETCH}`);
  return fetched.ok
    ? HERE
    : { ok: false, output: `${BROWSER_REPORT}\n${fetched.output}` };
}

// The same for a project's own folder, before a person's or a git hook's
// checks run in it: where packages are installed, for each product. A browser
// that could not be fetched is said; the checks then say what misses it.
export async function bringProjectBrowsers(
  from: string,
  out: (line: string) => void,
  shell: Shell = realShell,
): Promise<void> {
  const root = findFactory(resolve(from));
  if (!root) return;
  const folders = findProducts(root).products.map((one) => one.folder);
  for (const home of new Set([dirname(root), ...folders])) {
    const brought = await bringTestBrowser(home, shell, false);
    if (!brought.ok) out(brought.output);
  }
}

type Named = { name: string; revision: string };

// Whether the browsers this Playwright names are in the folder, whole.
function browsersIn(home: string, folder: string): boolean {
  const file = join(home, "node_modules", "playwright-core", "browsers.json");
  try {
    const { browsers } = JSON.parse(readFileSync(file, "utf8")) as {
      browsers: Named[];
    };
    const needed = browsers.filter((one) =>
      ["chromium", "chromium-headless-shell"].includes(one.name),
    );
    return needed.every(({ name, revision }) =>
      existsSync(
        join(
          folder,
          `${name.replaceAll("-", "_")}-${revision}`,
          "INSTALLATION_COMPLETE",
        ),
      ),
    );
  } catch {
    return false;
  }
}
