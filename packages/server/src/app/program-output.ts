// What another program on this computer says.

import { execFile } from "node:child_process";

const LIMITS = { timeout: 10_000, maxBuffer: 32 * 1024 * 1024 };

// Nothing when it fails: then nothing is known.
export function output(
  program: string,
  args: string[],
  env?: NodeJS.ProcessEnv,
): Promise<string> {
  return new Promise((resolve) => {
    execFile(
      program,
      args,
      { ...LIMITS, ...(env ? { env } : {}) },
      (_error, stdout) => {
        resolve(stdout);
      },
    );
  });
}

// Whether it ran and said yes (exit code 0).
export function succeeds(program: string, args: string[]): Promise<boolean> {
  return new Promise((resolve) => {
    execFile(program, args, LIMITS, (error) => {
      resolve(error === null);
    });
  });
}
