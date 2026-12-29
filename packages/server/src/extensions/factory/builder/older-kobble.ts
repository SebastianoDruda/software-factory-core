// A project on a newer Kobble than the one running: its upgrade reached the
// base branch while this Kobble was not updated. This Kobble's rules (the
// docs check first) would be applied to work that follows the newer ones and
// reported as faults, so every card waits instead, with its work kept, and
// carries on by itself once Kobble is updated. The project's version is the
// `core` in factory/factory.json, on the base branch as last fetched.

import {
  compareVersions,
  CORE_VERSION,
  FACTORY_FOLDER,
} from "@software-factory/core";

import { gitIn } from "../../../base-branch.ts";
import { saidAlready } from "./disk-pause.ts";
import { readNote } from "./protocol.ts";
import { Paused } from "./usage-limit.ts";

export const OLDER_WAIT_MS = 5 * 60_000;

// The project's version when it is newer than the running one; null when it
// is not, or none is recorded. `folder`: the project, or one of its copies.
export async function newerProjectVersion(
  folder: string,
  base: string,
  running: string = CORE_VERSION,
): Promise<string | null> {
  const text = await gitIn(folder)([
    "show",
    `origin/${base}:./${FACTORY_FOLDER}/factory.json`,
  ]);
  if (text === null) return null;
  try {
    const { core } = JSON.parse(text) as { core?: unknown };
    return typeof core === "string" && compareVersions(core, running) > 0
      ? core
      : null;
  } catch {
    return null;
  }
}

// Whether the card's thread says this very wait already.
export function saidOnThread(
  pause: Paused,
  thread: readonly { body: string }[],
): boolean {
  const last = thread.findLast((m) => readNote(m.body) === "paused");
  return (
    saidAlready(thread, pause.reason) &&
    (last?.body.includes(pause.text) ?? false)
  );
}

export function olderPause(project: string, now: Date): Paused {
  const until = new Date(now.getTime() + OLDER_WAIT_MS);
  const versions = `this Kobble (${CORE_VERSION}) is older than the project's (${project})`;
  return new Paused(
    until,
    `Waiting: ${versions}. Update Kobble on this computer: take the newest changes in the sidebar, or update and restart the Kobble you started. The card carries on by itself.`,
    false,
    versions,
    "kobble-older",
  );
}

// Throws the wait when the project is on a newer Kobble.
export async function waitForNewerKobble(
  folder: string,
  base: string,
  now: Date,
  thread: readonly { body: string }[] = [],
): Promise<void> {
  const newer = await newerProjectVersion(folder, base);
  if (newer === null) return;
  const pause = olderPause(newer, now);
  pause.quiet = saidOnThread(pause, thread);
  throw pause;
}
