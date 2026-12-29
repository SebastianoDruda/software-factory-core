// A copy's settings files (.env, .env.test …): never the owner's, never
// committed; the examples the project keeps (.env.example …) are.

import { copyFileSync, existsSync, readdirSync } from "node:fs";
import { basename, join, sep } from "node:path";

import { run } from "../processes.ts";

// Settings files an older factory may have copied into a copy; removed when
// found, so a job never runs with the owner's settings. The examples the
// project keeps (.env.example, .env.test.example …) stay: a copy's own
// settings start from them. The usual names for an example are .env.example,
// .env.sample and .env.template.
const EXAMPLE_ENDS = [".example", ".sample", ".template"];

function isSettings(file: string): boolean {
  const name = basename(file);
  return name === ".env" || name.startsWith(".env.");
}

function isExample(file: string): boolean {
  return exampleOf(file) !== null;
}

// The settings file an example makes (.env.sample makes .env), or null when
// the file is not an example.
export function exampleOf(file: string): string | null {
  if (!isSettings(file)) return null;
  const end = EXAMPLE_ENDS.find((one) => file.endsWith(one));
  return end ? file.slice(0, -end.length) : null;
}

export function leftOut(file: string): boolean {
  return isSettings(file) && !isExample(file);
}

// Installed packages, also half copied ones: made again from the lock file.
const NOT_PACKAGES = [
  ":(exclude,glob)**/node_modules",
  ":(exclude,glob)**/node_modules/**",
  ":(exclude,glob)**/node_modules.cloning/**",
];

// Stages everything in a copy but its installed packages and its own
// settings files (.env, .env.test …, made from the examples); changes to the
// examples are staged. Everything is added the plain way, which keeps to the
// project's .gitignore. (Leaving settings files out by name instead makes git
// refuse when the project ignores them already.) Each one that got staged is
// then put back to what the project has: nothing for a new one, the last
// commit's for one it keeps in git, so a change or a deletion is never saved.
// While main is merged in, the ones main changed are as main has them.
// `env`: another index to stage in (snapshot.ts).
export async function stageAllButSettings(
  folder: string,
  env: NodeJS.ProcessEnv = {},
): Promise<void> {
  const git = (...args: string[]) =>
    run("git", ["-C", folder, ...args], { env });
  const settings = async (...diff: string[]) =>
    (await git("diff", "--name-only", "--no-renames", "-z", ...diff))
      .split("\0")
      .filter(leftOut);
  await git("add", "--all", "--", ".", ...NOT_PACKAGES);
  const merging = await git("rev-parse", "--quiet", "--verify", "MERGE_HEAD")
    .then(() => true)
    .catch(() => false);
  // Main's changes since the branch left it, also a file the copy holds as
  // the branch had it.
  const mains = merging ? await settings("HEAD...MERGE_HEAD") : [];
  if (mains.length > 0)
    await git("reset", "--quiet", "MERGE_HEAD", "--", ...mains);
  const staged = (await settings("--cached")).filter(
    (file) => !mains.includes(file),
  );
  if (staged.length > 0) await git("reset", "--quiet", "--", ...staged);
}

// The files of a copy that have changes git does not hold yet (edited, new
// or deleted), as paths inside it, but its own settings files, which are
// never committed (stageAllButSettings). Empty when everything is kept.
export async function changedFiles(folder: string): Promise<string[]> {
  const out = await run("git", [
    "-C",
    folder,
    "status",
    "--porcelain",
    "-z",
    "--no-renames",
    "--untracked-files=all",
  ]);
  return out
    .split("\0")
    .filter((entry) => entry !== "")
    .map((entry) => entry.slice(3))
    .filter((file) => !leftOut(file));
}

// The settings files (.env, .env.*) anywhere in a copy but in installed
// packages and git's own folder, as paths inside it. (fs.globSync's "**"
// does not find them on every Node version: the folder is read instead.)
export function settingsIn(folder: string): string[] {
  return readdirSync(folder, { recursive: true, encoding: "utf8" })
    .map((path) => path.split(sep).join("/"))
    .filter(
      (path) =>
        /(^|\/)\.env(\.[\w.-]+)?$/.test(path) &&
        !/(^|\/)(node_modules|\.git)\//.test(path),
    );
}

// A copy's own settings: made from the project's examples where it has none
// yet, never the owner's; a product's copy settings (copyEnv) come on top.
// Gives back every file an example makes, as paths in the copy.
export function settingsFromExamples(folder: string): string[] {
  return settingsIn(folder).flatMap((example) => {
    const made = exampleOf(example);
    if (!made) return [];
    const own = join(folder, made);
    if (!existsSync(own)) copyFileSync(join(folder, example), own);
    return [made];
  });
}
