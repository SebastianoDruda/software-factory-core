// What Codex is given for one run, made from the same list as Claude Code's
// (rights.ts): which of its tools are there, a permission profile its sandbox
// holds, and the settings of every command of its shell. Every run gets a
// profile: what must not happen is held by the computer, also in a script.
// Codex's sandbox helper starts Codex again inside those limits, so they also
// allow the folders its own program is read from, or no thread starts.

import {
  existsSync,
  lstatSync,
  mkdirSync,
  readlinkSync,
  realpathSync,
} from "node:fs";
import { homedir, userInfo } from "node:os";
import { basename, delimiter, dirname, join, resolve, sep } from "node:path";

import { kobbleHome } from "../projects/home.ts";
import { listProjects } from "../projects/projects.ts";

import type { RunOptions } from "./claude.ts";
import { ownWorktrees, worktreeOf } from "./codex-worktrees.ts";
import {
  envFiles,
  gitFolder,
  type OwnShell,
  shellEnv,
  shellFolders,
  shellLimits,
} from "./own-shell.ts";
import { tempEnv } from "./temp-env.ts";
import { cacheEnv, noPushEnv, signIns, trialKeys } from "./shell-env.ts";
import { type Access, accessOf, keptFromEnv } from "./rights.ts";

export const PROFILE = "factory";

type Files = Record<string, "read" | "write" | "none">;

export type CodexLimits = {
  // None on Windows for the builder, whose sandbox there has not been tried.
  profile: { filesystem: Files; network: { enabled: boolean } } | null;
  config: Record<string, unknown>;
};

export function codexLimits(
  executable: string,
  options: RunOptions,
  platform: NodeJS.Platform = process.platform,
): CodexLimits {
  const access = accessOf(options);
  const config = switches(access, options);
  if (platform === "win32" && options.codexFullAccess)
    return { profile: null, config };
  const filesystem: Files = {
    ...readable(executable, options, access),
    ...written(options, access),
    ...(options.shell ? ownPlaces(options.shell) : {}),
    ...entries(hidden(options, access), "none"),
  };
  return {
    profile: { filesystem, network: { enabled: access.shell } },
    config: {
      ...config,
      permissions: {
        [PROFILE]: { filesystem, network: { enabled: access.shell } },
      },
    },
  };
}

// Which of Codex's own tools are there, and what each command of its shell
// is started with. Where it can only read, it reads with its shell.
function switches(
  access: Access,
  options: RunOptions,
): Record<string, unknown> {
  const { shell } = options;
  let env: Record<string, string> | null = null;
  if (shell) env = shellEnv(shell, shellFolders(shell).tmp);
  // The builder keeps the person's own caches; any other shell, whose home
  // folder is only read, gets caches of its own.
  else if (access.shell && !options.codexFullAccess)
    env = { ...noPushEnv(), ...cacheEnv(cacheFolder(), options.cwd) };
  else if (access.shell) env = noPushEnv();
  if (env && options.tempFolder)
    env = { ...env, ...tempEnv(options.tempFolder) };
  return {
    features: {
      shell_tool: access.shell || access.reads,
      view_image: access.reads,
      // The account's own connected tools can write to GitHub.
      apps: false,
      plugins: false,
    },
    agents: { enabled: access.everything },
    // "live" reads the web as it is now, pages too.
    web_search: access.web ? "live" : "disabled",
    ...(env ? { shell_environment_policy: { set: env } } : {}),
  };
}

function cacheFolder(): string {
  const folder = join(kobbleHome(), "shells", "codex-cache");
  mkdirSync(folder, { recursive: true });
  return folder;
}

const entries = (paths: string[], access: Files[string]): Files =>
  Object.fromEntries(paths.map((path) => [path, access]));

const present = (paths: string[]) =>
  paths.filter(existsSync).map((path) => realpathSync(path));

// With a shell of its own to run commands, the computer is read, as with
// Claude Code. To read only, the project; with no tool, nothing but the
// instructions Codex itself opens.
function readable(
  executable: string,
  options: RunOptions,
  access: Access,
): Files {
  if (access.shell) return { ":root": "read" };
  const program = codexProgramFolders(executable, {
    path: options.env?.PATH ?? process.env.PATH ?? "",
  });
  const project = access.reads
    ? [options.cwd]
    : present([join(options.cwd, "AGENTS.md")]);
  return { ":minimal": "read", ...entries([...program, ...project], "read") };
}

// Where it writes. An agent that only reads: the places it is given.
function written(options: RunOptions, access: Access): Files {
  const paths = [
    ...(access.writes || access.shell ? givenPlaces(options) : []),
    ...(options.readOnly ? [] : copyPlaces(options, access)),
    ...(access.shell && !options.shell ? ownTmp(options) : []),
  ];
  return options.codexFullAccess
    ? builderPlaces(options.cwd, paths)
    : entries(paths, "write");
}

const givenPlaces = (options: RunOptions): string[] =>
  [...(options.writable ?? []), options.editFolder].filter(
    (place) => place !== undefined,
  );

// The copy it works in, and the repository it commits to.
function copyPlaces(options: RunOptions, access: Access): string[] {
  if (!access.writes && !access.shell) return [];
  const git = gitFolder(options.cwd);
  const own = git ? worktreeOf(options.cwd) : null;
  return [options.cwd, git, own].filter((path) => path !== null);
}

// Any other shell than one of its own, whose /tmp is its own.
const ownTmp = (options: RunOptions): string[] => [
  ":tmpdir",
  "/tmp",
  ...(options.codexFullAccess ? [] : [cacheFolder()]),
];

// The builder writes the home folder, as it did with no sandbox. The
// project's own folder stays as it is (it works in its copy, and commits to
// the repository), and so does what holds its limits.
function builderPlaces(cwd: string, paths: string[]): Files {
  const main = mainOf(cwd);
  return {
    ...(main === resolve(cwd) ? {} : entries(present([main]), "read")),
    ...entries(
      [...paths, homedir(), ...present(["/var/tmp", runtimeFolder()])],
      "write",
    ),
    ...entries(
      present([
        join(kobbleHome(), "shells"),
        process.env.CODEX_HOME ?? join(homedir(), ".codex"),
      ]),
      "read",
    ),
  };
}

// The places of a shell of its own (own-shell.ts), the same as Claude
// Code's get.
function ownPlaces(shell: OwnShell): Files {
  const limits = shellLimits(shell);
  return {
    ...entries(limits.readOnly, "read"),
    ...entries(limits.writable, "write"),
    ...entries(limits.kept, "read"),
    ...entries(ownWorktrees(shell), "write"),
  };
}

// The person's runtime folder, where containers without root keep their state.
const runtimeFolder = () => `/run/user/${String(userInfo().uid)}`;

// Sockets that reach programs outside, which would act for the agent.
function sockets(full: boolean): string[] {
  if (!full)
    return ["/run/user", "/run/dbus", "/run/docker.sock", "/run/podman"];
  // The builder keeps what runs containers, as with Claude Code.
  return [
    ...["bus", "keyring", "gnupg", "gcr", "ssh-agent.socket"].map(
      (name) => `${runtimeFolder()}/${name}`,
    ),
    process.env.SSH_AUTH_SOCK ?? "",
  ];
}

// The project's own folder, of which a copy is a worktree.
function mainOf(cwd: string): string {
  const git = gitFolder(cwd);
  return git && basename(git) === ".git" ? dirname(git) : resolve(cwd);
}

// The `.env` files and keys that are not there for it.
function secrets(options: RunOptions, access: Access): string[] {
  const home = homedir();
  const main = mainOf(options.cwd);
  const theirs = [main, ...listProjects().map(({ folder }) => folder)]
    .filter((folder) => existsSync(folder))
    // The copy it works in has its own, which its products read.
    .filter((folder) => !keptFromEnv(options) || folder !== options.cwd);
  const own = keptFromEnv(options) ? envFiles(options.cwd) : [];
  const env = access.shell ? theirs.flatMap(envFiles) : [];
  return [...own, ...env, ...trialKeys(home), ...signIns(home)];
}

function hidden(options: RunOptions, access: Access): string[] {
  const full = Boolean(options.codexFullAccess);
  let paths: string[] = [];
  if (options.shell) paths = shellLimits(options.shell).hidden;
  else if (access.shell) paths = secrets(options, access);
  // Without the whole computer to read, only the project's own matter.
  else if (access.reads && keptFromEnv(options)) paths = envFiles(options.cwd);
  // With one thing hidden, Codex runs no command outside its sandbox, whatever
  // rule a person saved for their own Codex ("always allow"): always one.
  const nothing = join(kobbleHome(), "shells", "nothing");
  mkdirSync(nothing, { recursive: true });
  return present([...paths, ...(access.shell ? sockets(full) : []), nothing]);
}

type Where = { path?: string; home?: string };

export function codexProgramFolders(
  executable: string,
  { path = process.env.PATH ?? "", home = homedir() }: Where = {},
): string[] {
  // Every match on the PATH: the first may be a wrapper that starts a later one.
  const found = executable.includes(sep)
    ? [resolve(executable)]
    : path
        .split(delimiter)
        .filter(Boolean)
        .map((folder) => resolve(folder, executable));
  const folders = new Set<string>();
  // A folder around the home folder would open the person's own files: then
  // only the file itself is allowed.
  const allow = (folder: string, file: string) => {
    const tooWide = `${home}${sep}`.startsWith(join(folder, sep));
    folders.add(tooWide ? file : folder);
  };
  for (const start of found.filter((one) => existsSync(one))) {
    const { links, real } = follow(start);
    // The system's own links (such as /var) are part of its platform paths.
    for (const link of links)
      if (dirname(dirname(link)) !== dirname(link)) allow(dirname(link), link);
    allow(installFolder(real), real);
  }
  return [...folders];
}

// Each link met on the way to a file, and the file it ends at.
function follow(file: string): { links: string[]; real: string } {
  const links: string[] = [];
  const ahead = file.split(sep).filter(Boolean);
  let real: string = sep;
  for (let part = ahead.shift(); part; part = ahead.shift()) {
    const next = join(real, part);
    if (!lstatSync(next).isSymbolicLink()) {
      real = next;
      continue;
    }
    links.push(next);
    const target = resolve(real, readlinkSync(next));
    ahead.unshift(...target.split(sep).filter(Boolean));
    real = sep;
  }
  return { links, real };
}

// A packaged install keeps helpers beside its `bin` folder. Without the package
// file that says so, the folder above could hold anything.
function installFolder(program: string): string {
  const folder = dirname(program);
  const above = dirname(folder);
  const packaged = ["codex-package.json", "package.json"].some((name) =>
    existsSync(join(above, name)),
  );
  return basename(folder) === "bin" && packaged ? above : folder;
}
