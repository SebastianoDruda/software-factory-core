// The demo of an earlier start. Deleting it can take very long (card copies
// with their installed packages), so no start waits for it: its folders are
// moved aside, which takes a moment whatever they hold
// (make-environment.ts), and the start command deletes them in a process of
// their own once Kobble's server is starting. What a stop or a failure
// leaves is found again by the next start.

import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, readdirSync, renameSync, rmSync } from "node:fs";
import { rm } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SLOW_MS = 60_000;

const say = (line: string) => process.stderr.write(`${line}\n`);

// The error's code (`EACCES`), never its message: that holds whole paths.
const codeOf = (error: unknown) =>
  (error as NodeJS.ErrnoException).code ?? "unknown error";

// Gives each folder there is a name of its own next to it. One that cannot be
// renamed (Windows, with a program still in it) is deleted here and now.
export function moveAside(folders: string[]): void {
  const stamp = String(Date.now());
  for (const folder of folders) {
    if (!existsSync(folder)) continue;
    try {
      renameSync(folder, `${folder}-old-${stamp}`);
    } catch (error) {
      say(
        `Could not move the old demo folder ${basename(folder)} aside (${codeOf(error)}). Deleting it first, which can take a while.`,
      );
      rmSync(folder, { recursive: true, force: true });
    }
  }
}

// What was moved aside from a demo's project, its prototypes' copies and its
// builder's, and is still there.
export function oldOnes(project: string): string[] {
  const home = dirname(project);
  if (!existsSync(home)) return [];
  const name = basename(project);
  return readdirSync(home)
    .filter(
      (one) =>
        one.startsWith(name) &&
        /^(-prototypes|-factory-copies)?-old-\d+$/.test(one.slice(name.length)),
    )
    .map((one) => join(home, one));
}

type Deleting = {
  remove?: (folder: string) => Promise<void>;
  log?: (line: string) => void;
  slowMs?: number;
};

// Deletes the folders, all at once so one that hangs holds up no other. Says
// when one takes long, and when one could not be deleted.
export async function deleteOld(
  folders: string[],
  {
    remove = (folder) => rm(folder, { recursive: true, force: true }),
    log = say,
    slowMs = SLOW_MS,
  }: Deleting = {},
): Promise<void> {
  await Promise.all(
    folders.map(async (folder) => {
      const name = basename(folder);
      const slow = setTimeout(() => {
        log(
          `Still deleting the old demo folder ${name} after ${String(Math.round(slowMs / 1000))} seconds. The demo does not wait for it.`,
        );
      }, slowMs);
      try {
        await remove(folder);
      } catch (error) {
        log(
          `Could not delete the old demo folder ${name} (${codeOf(error)}). The next start tries again.`,
        );
      } finally {
        clearTimeout(slow);
      }
    }),
  );
}

// Deletes what was moved aside from these demos, in a process of its own: the
// caller stops it when it stops. Null when there is nothing to delete.
export function deleteInBackground(projects: string[]): ChildProcess | null {
  const folders = projects.flatMap(oldOnes);
  if (folders.length === 0) return null;
  const child = spawn(
    process.execPath,
    [
      "--experimental-strip-types",
      "--disable-warning=ExperimentalWarning",
      fileURLToPath(import.meta.url),
      ...folders,
    ],
    { stdio: "inherit" },
  );
  child.on("error", (error) => {
    say(
      `Could not start deleting the old demo folders (${codeOf(error)}). The next start tries again.`,
    );
  });
  return child;
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  await deleteOld(process.argv.slice(2));
