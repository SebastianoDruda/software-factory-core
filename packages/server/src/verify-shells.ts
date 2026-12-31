// The command lines `software-factory verify` runs, through the system's
// shell, in a product's folder.

import { spawn, spawnSync } from "node:child_process";

import { whyUnfinished } from "@software-factory/core";

// Runs a command line in a folder, its output shown; true when it passed.
export type Shell = (command: string, cwd: string) => boolean;
// The same, with what it said kept.
export type KeepingShell = (
  command: string,
  cwd: string,
) => Promise<{ ok: boolean; output: string }>;

// Set by who runs a failed test file again itself: Kobble's own upgrade
// (updates/upgrade-checks.ts), which also tells it in its log.
export const RUNS_ALONE_ITSELF = "SOFTWARE_FACTORY_RUNS_ALONE_ITSELF";

// Git tells a hook which repository it runs for (GIT_DIR and friends); a
// product's check that makes its own scratch repository would inherit them
// and change this one instead, so the checks start without them.
const GIT_HOOK_VARIABLES = [
  "GIT_DIR",
  "GIT_WORK_TREE",
  "GIT_INDEX_FILE",
  "GIT_COMMON_DIR",
  "GIT_PREFIX",
  "GIT_OBJECT_DIRECTORY",
  "GIT_ALTERNATE_OBJECT_DIRECTORIES",
  // Said to this check alone, not to what its tests start.
  RUNS_ALONE_ITSELF,
];

function checkEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  for (const name of GIT_HOOK_VARIABLES) Reflect.deleteProperty(env, name);
  return env;
}

export const realShell: Shell = (command, cwd) => {
  const ran = spawnSync(command, {
    cwd,
    env: checkEnv(),
    shell: true,
    stdio: "inherit",
  });
  const why = whyUnfinished("The check", {
    code: ran.status,
    signal: ran.signal,
    error: ran.error,
  });
  if (why) process.stdout.write(`${why}\n`);
  return ran.status === 0;
};

// Runs a command line in a folder, its output kept and, when asked, shown.
export const keeping =
  (shown: boolean): KeepingShell =>
  (command, cwd) =>
    new Promise((resolve) => {
      const child = spawn(command, {
        cwd,
        env: checkEnv(),
        shell: true,
        stdio: ["ignore", "pipe", "pipe"],
      });
      let output = "";
      const collect = (chunk: Buffer) => {
        output += chunk.toString();
        if (shown) process.stdout.write(chunk);
      };
      child.stdout.on("data", collect);
      child.stderr.on("data", collect);
      // The last line says why when it did not end by itself.
      const done = (code: number | null, why: string | null) => {
        if (why) collect(Buffer.from(`\n${why}\n`));
        resolve({ ok: code === 0, output });
      };
      child.on("error", (error) => {
        done(null, whyUnfinished("The check", { code: null, error }));
      });
      child.on("close", (code, signal) => {
        done(code, whyUnfinished("The check", { code, signal }));
      });
    });
