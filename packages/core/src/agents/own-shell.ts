// A shell of its own, for an agent that works in a copy like any developer:
// every command runs without being judged, and what must not happen is held
// by the computer, also inside a script. The project is read, never written;
// the secrets are not there; a push has nobody to sign in as. Claude Code
// runs each command through the script below (bubblewrap on Linux,
// sandbox-exec on macOS); Codex gets the same limits as its sandbox profile
// (codex-limits.ts).

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";

import { GIT } from "@software-factory/knowledge-base";

import { kobbleHome } from "../projects/home.ts";

export type OwnShell = {
  // The project: read, never written, its branches and history too.
  project: string;
  // Where the agent works.
  copies: string;
  // The folder of all copies: the others' are only read.
  allCopies: string;
  // Git branches under this name are the agent's own (`factory/X-1`).
  branches: string;
  // Settings every command of the shell gets, over the computer's.
  env: Record<string, string>;
};

export type ShellLimits = {
  readOnly: string[];
  // Inside a read-only folder, what is written all the same.
  writable: string[];
  // Inside a writable folder, what is only read all the same.
  kept: string[];
  // Not there at all: the secrets and the sign-ins.
  hidden: string[];
};

const SEATBELT = "/usr/bin/sandbox-exec";
// Where a distribution installs bubblewrap.
const BUBBLEWRAP = [
  "/usr/bin/bwrap",
  "/bin/bwrap",
  "/usr/local/bin/bwrap",
].find((file) => existsSync(file));

let held: boolean | undefined;

// Whether this computer can hold those limits.
export function shellHolds(): boolean {
  if (held === undefined) {
    if (process.platform === "darwin") held = existsSync(SEATBELT);
    else if (process.platform === "linux" && BUBBLEWRAP)
      held =
        spawnSync(BUBBLEWRAP, ["--bind", "/", "/", "true"], { timeout: 10_000 })
          .status === 0;
    else held = false;
  }
  return held;
}

const real = (path: string) =>
  existsSync(path) ? realpathSync(path) : resolve(path);

const within = (path: string, folder: string) =>
  path === folder || path.startsWith(folder + sep);

// The repository's own folder, also for a project that is itself a worktree.
function gitFolder(project: string): string | null {
  const asked = spawnSync(
    GIT,
    ["-C", project, "rev-parse", "--git-common-dir"],
    { encoding: "utf8" },
  );
  return asked.status === 0
    ? real(resolve(project, asked.stdout.trim()))
    : null;
}

// What a commit, a branch and a worktree of the agent's own write in the
// repository, and the other worktrees' folders, which stay as they are.
function gitPlaces(shell: OwnShell, git: string) {
  const branches = [
    join(git, "refs", "heads", shell.branches),
    join(git, "logs", "refs", "heads", shell.branches),
  ];
  const writable = [join(git, "objects"), join(git, "worktrees"), ...branches];
  for (const folder of writable) mkdirSync(folder, { recursive: true });
  const worktrees = join(git, "worktrees");
  const copies = real(shell.copies);
  const kept = readdirSync(worktrees)
    .map((name) => join(worktrees, name))
    .filter((folder) => {
      const file = join(folder, "gitdir");
      return (
        !existsSync(file) ||
        !within(resolve(folder, readFileSync(file, "utf8").trim()), copies)
      );
    });
  return { writable, kept };
}

// The `.env` files git does not keep (the ones it keeps hold no secret:
// everybody with the code has them).
function envFiles(folder: string): string[] {
  const listed = spawnSync(
    GIT,
    [
      "-C",
      folder,
      "ls-files",
      "-z",
      "--others",
      // Installed packages are not walked: it would take seconds each turn.
      "--exclude=node_modules/",
      "--",
      ":(glob)**/.env*",
    ],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  if (listed.status !== 0) return [];
  return listed.stdout
    .split("\0")
    .filter(Boolean)
    .map((file) => join(folder, file));
}

// The test accounts' keys, and what signs in to GitHub.
function signIns(home: string): string[] {
  return [
    // Kobble's usual home folder too, where this server's is another one.
    ...new Set([
      join(kobbleHome(), "trying"),
      join(home, ".software-factory", "trying"),
    ]),
    join(home, ".ssh"),
    join(home, ".config", "gh"),
    join(home, ".git-credentials"),
    join(home, ".config", "git", "credentials"),
    join(home, ".netrc"),
    // The keyring, which `gh` and git can keep a sign-in in.
    ...(process.getuid ? [`/run/user/${String(process.getuid())}/bus`] : []),
  ];
}

export function shellLimits(shell: OwnShell, home = homedir()): ShellLimits {
  const project = real(shell.project);
  const git = gitFolder(project);
  const places = git ? gitPlaces(shell, git) : { writable: [], kept: [] };
  return {
    readOnly: [
      ...new Set([
        project,
        real(shell.allCopies),
        ...(git && !within(git, project) ? [git] : []),
      ]),
    ],
    writable: [real(shell.copies), ...places.writable],
    kept: places.kept,
    hidden: [
      ...envFiles(project),
      ...envFiles(real(shell.copies)),
      ...signIns(home).filter((path) => existsSync(path)),
    ],
  };
}

// A push over the network goes nowhere and nothing signs in, also from a
// script. A push to a folder on this computer stays, as a project's own
// tests make them.
export function shellEnv(shell: OwnShell): Record<string, string> {
  const nowhere = "url.kobble-never-pushes://.pushInsteadOf";
  const git = [
    ["credential.helper", ""],
    // Git's own tidying rewrites what belongs to the project.
    ["maintenance.auto", "false"],
    ["gc.auto", "0"],
    [nowhere, "https://"],
    [nowhere, "http://"],
    [nowhere, "ssh://"],
    [nowhere, "git@"],
  ];
  return {
    GH_TOKEN: "kobble-may-not",
    GITHUB_TOKEN: "kobble-may-not",
    SSH_AUTH_SOCK: "",
    GIT_TERMINAL_PROMPT: "0",
    GIT_CONFIG_COUNT: String(git.length),
    ...Object.fromEntries(
      git.flatMap(([key = "", value = ""], at) => [
        [`GIT_CONFIG_KEY_${String(at)}`, key],
        [`GIT_CONFIG_VALUE_${String(at)}`, value],
      ]),
    ),
    ...shell.env,
  };
}

const word = (text: string) => `'${text.replaceAll("'", "'\\''")}'`;

export function bubblewrap(limits: ShellLimits): string[] {
  const bind = (kind: string, paths: string[]) =>
    paths.flatMap((path) => [kind, path, path]);
  return [
    BUBBLEWRAP ?? "bwrap",
    "--bind",
    "/",
    "/",
    "--dev-bind",
    "/dev",
    "/dev",
    ...bind("--ro-bind", limits.readOnly),
    ...bind("--bind", limits.writable),
    ...bind("--ro-bind", limits.kept),
    ...limits.hidden.flatMap((path) =>
      statSync(path).isDirectory()
        ? ["--tmpfs", path]
        : ["--ro-bind", "/dev/null", path],
    ),
    "--",
  ];
}

// macOS's sandbox: the last rule that fits wins.
export function seatbelt(limits: ShellLimits): string {
  const rule = (verb: string, what: string, paths: string[]) => {
    if (paths.length === 0) return [];
    const where = paths.map((path) => `(subpath ${JSON.stringify(path)})`);
    return [`(${verb} ${what} ${where.join(" ")})`];
  };
  return [
    "(version 1)",
    "(allow default)",
    ...rule("deny", "file-write*", limits.readOnly),
    ...rule("allow", "file-write*", limits.writable),
    ...rule("deny", "file-write*", limits.kept),
    ...rule("deny", "file-read* file-write*", limits.hidden),
  ].join("\n");
}

// The script every command of the shell goes through, written again for each
// turn (secrets and worktrees change) at the same path, so a running session
// picks it up.
export function shellScript(shell: OwnShell): string {
  const limits = shellLimits(shell);
  const key = createHash("sha256")
    .update(`${shell.project}\0${shell.copies}`)
    .digest("hex")
    .slice(0, 16);
  const folder = join(tmpdir(), "kobble-shells");
  mkdirSync(folder, { recursive: true });
  const file = join(folder, `${key}.sh`);
  const inside =
    process.platform === "darwin"
      ? [SEATBELT, "-p", seatbelt(limits)]
      : bubblewrap(limits);
  const script = [
    "#!/bin/bash",
    ...Object.entries(shellEnv(shell)).map(
      ([name, value]) => `export ${name}=${word(value)}`,
    ),
    `exec ${inside.map(word).join(" ")} /bin/bash -c "$1"`,
    "",
  ].join("\n");
  const temp = `${file}.${String(process.pid)}.tmp`;
  writeFileSync(temp, script, { mode: 0o700 });
  renameSync(temp, file);
  return file;
}
