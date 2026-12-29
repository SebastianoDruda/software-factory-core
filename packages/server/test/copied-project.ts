// A made-up project with its git, its origin and its cards' copies, copied to
// a new place: making one starts dozens of git programs, copying one starts
// none. Git writes whole paths in a few files; they are made to name the new
// place.

import {
  constants,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { run, Workspace } from "@software-factory/core";

export function copyProject(from: string, to: string): void {
  cpSync(from, to, {
    recursive: true,
    verbatimSymlinks: true,
    mode: constants.COPYFILE_FICLONE,
  });
  const git = join(to, "project", ".git");
  const linked = join(git, "worktrees");
  const copies = join(to, "copies");
  const named = [
    join(git, "config"),
    ...inside(linked).map((name) => join(linked, name, "gitdir")),
    ...inside(copies).map((name) => join(copies, name, ".git")),
  ];
  for (const file of named)
    if (existsSync(file))
      writeFileSync(file, readFileSync(file, "utf8").replaceAll(from, to));
}

const inside = (folder: string) =>
  existsSync(folder) ? readdirSync(folder) : [];

// Each project a test file asks for is made once, and every test gets a copy.
const projects = new Map<string, Promise<string>>();

// `commands`: what the product's own product.json says (its prepare, say).
// `more`: more of the product's description.
export async function project(
  commands: Record<string, unknown> = {},
  more: Record<string, unknown> = {},
) {
  const same = JSON.stringify([commands, more]);
  const once = projects.get(same) ?? makeProject(commands, more);
  projects.set(same, once);
  const folder = mkdtempSync(join(tmpdir(), "builder-"));
  copyProject(await once, folder);
  return {
    folder,
    source: join(folder, "project"),
    copy: copiesOf(folder),
  };
}

async function makeProject(
  commands: Record<string, unknown>,
  more: Record<string, unknown>,
): Promise<string> {
  const folder = mkdtempSync(join(tmpdir(), "builder-"));
  const source = join(folder, "project");
  await run("git", ["init", "--quiet", "--bare", join(folder, "origin.git")]);
  await run("git", ["init", "--quiet", "-b", "main", source]);
  const write = (path: string, text: string) => {
    mkdirSync(join(source, path, ".."), { recursive: true });
    writeFileSync(join(source, path), text);
  };
  write(
    "factory/factory.json",
    JSON.stringify({
      name: "Co",
      about: "A test.",
      tracker: "github",
      kits: ["web-kit"],
      extensions: [],
      // The product is described next to its code (0.6.0): the builder's own
      // checks find it there.
      products: ["app"],
    }),
  );
  write(
    "app/product.json",
    JSON.stringify({
      id: "app",
      name: "App",
      kind: "web-app",
      about: "The app.",
      commands,
      ...more,
    }),
  );
  write("app/README.md", "The app\n");
  writeFileSync(join(source, ".gitignore"), "node_modules\n");
  writeFileSync(join(source, "app", "package-lock.json"), "{}");
  const git = (...args: string[]) => run("git", ["-C", source, ...args]);
  await git("add", ".");
  await git("commit", "--quiet", "-m", "start");
  // Origin is the board's repository on GitHub, as the builder checks; git
  // takes that name to the bare repository here.
  await git("remote", "add", "origin", "https://github.com/o/r.git");
  await git(
    "config",
    `url.${join(folder, "origin.git")}.insteadOf`,
    "https://github.com/o/r.git",
  );
  await git("push", "--quiet", "origin", "main");
  return folder;
}

// The working copies of the project made in `folder`.
export const copiesOf = (folder: string) => (name: string) =>
  Promise.resolve(
    new Workspace(
      {
        source: join(folder, "project"),
        workspaces: join(folder, "copies"),
        baseBranch: "main",
      },
      name,
    ),
  );
