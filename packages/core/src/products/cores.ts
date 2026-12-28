// The computer's cores, shared between everything that tests on it (decision
// 1163). A permit is a file naming the process that holds it, in one folder
// for the whole computer: a test file takes one before it runs and gives it
// back when it ends, so a check alone gets all of them and several get their
// part, worked out again each time one begins or ends. As many as the computer
// has cores, with memory kept for the person at the computer and the agents'
// browsers. No core is kept back: a full run can fill them all.

import { randomUUID } from "node:crypto";
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { availableParallelism, homedir, totalmem } from "node:os";
import { join } from "node:path";

import { availableMemory } from "./free-memory.ts";

const GB = 2 ** 30;
// Memory kept for the computer and its browsers, and what one test file
// needs with the programs it starts.
const KEPT_MEMORY = 8 * GB;
const EACH_MEMORY = GB;
// With less free than this, nobody starts beside another.
const LOW_MEMORY = 1.5 * GB;

// One folder for everything on this computer: the temporary folder differs
// between programs, the user's own folder does not.
export const coresFolder = () => join(homedir(), ".software-factory", "cores");

// How many test files run at once on this computer.
export function coreSlots(
  cores = availableParallelism(),
  memory = totalmem(),
): number {
  const byMemory = Math.floor((memory - KEPT_MEMORY) / EACH_MEMORY);
  return Math.max(1, Math.min(cores, byMemory));
}

// A check that is running, until it is given back.
export function holdCheck(folder = coresFolder()): () => void {
  mkdirSync(folder, { recursive: true });
  const mine = join(folder, `check-${String(process.pid)}-${randomUUID()}`);
  writeFileSync(mine, String(process.pid));
  return () => {
    rmSync(mine, { force: true });
  };
}

// For a test tool that takes no permits (Vitest reads VITEST_MAX_WORKERS):
// its part of the slots among the checks running now; none while it is the
// only one, so the tool decides as it did.
export function sharedWorkers(
  folder = coresFolder(),
  slots = coreSlots(),
): number | undefined {
  let running: number;
  try {
    running = readdirSync(folder)
      .filter((name) => name.startsWith("check-"))
      .filter((name) => isHeld(join(folder, name))).length;
  } catch {
    return undefined;
  }
  return running > 1 ? Math.max(1, Math.floor(slots / running)) : undefined;
}

export type CoreOptions = {
  slots?: number;
  free?: () => number;
  pollMs?: number;
};

// Waits for a permit; how to give it back.
export async function takeCore(
  folder: string,
  {
    slots = coreSlots(),
    free = availableMemory,
    pollMs = 100,
  }: CoreOptions = {},
): Promise<() => void> {
  mkdirSync(folder, { recursive: true });
  for (;;) {
    const taken = tryTake(folder, slots, free);
    if (taken) return taken;
    // Not all at the same moment again.
    await new Promise((done) =>
      setTimeout(done, pollMs * (0.5 + (process.pid % 10) / 10)),
    );
  }
}

function tryTake(
  folder: string,
  slots: number,
  free: () => number,
): (() => void) | null {
  const files = Array.from({ length: slots }, (_, at) =>
    join(folder, `core-${String(at)}`),
  );
  const held = files.filter(isHeld);
  // Memory is asked only when a core is open: on macOS that starts a program.
  if (held.length === files.length) return null;
  if (held.length > 0 && free() < LOW_MEMORY) return null;
  for (const file of files) {
    if (held.includes(file)) continue;
    try {
      writeFileSync(file, String(process.pid), { flag: "wx" });
      return () => {
        if (read(file) === String(process.pid)) rmSync(file, { force: true });
      };
    } catch {
      // Another took it just now.
    }
  }
  return null;
}

// Whether a live process holds it; what a gone one left is taken away, by
// one of those looking only (a rename succeeds once).
function isHeld(file: string): boolean {
  const holder = read(file);
  if (holder === null) return false;
  // Just made and not written yet.
  if (holder === "") return true;
  if (isGoing(Number(holder))) return true;
  try {
    const aside = `${file}.${String(process.pid)}`;
    renameSync(file, aside);
    rmSync(aside, { force: true });
  } catch {
    // Another did.
  }
  return false;
}

function read(file: string): string | null {
  try {
    return readFileSync(file, "utf8");
  } catch {
    return null;
  }
}

function isGoing(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    // Another user's program answers "not allowed": it is going.
    return (error as NodeJS.ErrnoException).code !== "ESRCH";
  }
}
