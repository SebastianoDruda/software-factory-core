// The limits of a Codex session that reads the project and writes one folder,
// and of one with a shell of its own (own-shell.ts).
// Codex's sandbox helper starts Codex again inside those limits, so they also
// allow the folders its own program is read from, or no thread starts.

import { existsSync, lstatSync, readlinkSync } from "node:fs";
import { homedir } from "node:os";
import { basename, delimiter, dirname, join, resolve, sep } from "node:path";

import type { RunOptions } from "./claude.ts";
import { type OwnShell, shellEnv, shellLimits } from "./own-shell.ts";

export const RESTRICTED_PROFILE = "factory-restricted";

export function usesRestrictedPermissions(
  options?: RunOptions,
): options is RunOptions {
  return Boolean(
    options?.readOnly &&
    (options.editFolder || options.writable?.length) &&
    !options.codexFullAccess,
  );
}

export function restrictedProfile(executable: string, options: RunOptions) {
  if (!usesRestrictedPermissions(options)) return undefined;
  const program = codexProgramFolders(executable, {
    path: options.env?.PATH ?? process.env.PATH ?? "",
  });
  const written = [...(options.writable ?? []), options.editFolder].filter(
    (place) => place !== undefined,
  );
  const places = (paths: string[], access: string) =>
    Object.fromEntries(paths.map((path) => [path, access]));
  const reads = {
    ":minimal": "read",
    ...places(program, "read"),
    [options.cwd]: "read",
    ...places(written, "write"),
  };
  const { shell } = options;
  return {
    permissions: RESTRICTED_PROFILE,
    config: {
      permissions: {
        [RESTRICTED_PROFILE]: {
          filesystem: shell
            ? { ...reads, ...ownShell(shell, places, written) }
            : reads,
          network: { enabled: Boolean(shell) },
        },
      },
      // Every command gets the shell's settings, and its web search reads the
      // web as it is now.
      ...(shell
        ? {
            shell_environment_policy: { set: shellEnv(shell) },
            web_search: "live",
          }
        : {}),
    },
  };
}

// The whole computer is read; written are its temporary folders, what package
// managers keep, and the agent's own places. The secrets are not there.
function ownShell(
  shell: OwnShell,
  places: (paths: string[], access: string) => Record<string, string>,
  written: string[],
) {
  const limits = shellLimits(shell);
  const caches = [".npm", ".cache", ".local/share", ".yarn", ".cargo"]
    .map((folder) => join(homedir(), folder))
    .filter((folder) => existsSync(folder));
  return {
    ":root": "read",
    ":tmpdir": "write",
    "/tmp": "write",
    ...places(caches, "write"),
    ...places(limits.readOnly, "read"),
    ...places([...limits.writable, ...written], "write"),
    ...places(limits.kept, "read"),
    ...places(limits.hidden, "none"),
  };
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
