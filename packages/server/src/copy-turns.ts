// One at a time on a copy's folder: what makes a copy ready and what takes it
// away wait for each other. At a start of Kobble the upgrade took up its copy
// (`kobble-upgrade`) while the sweep removed it for the merged pull request
// before, so the upgrade found half a folder.

import { existsSync, realpathSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

const turns = new Map<string, Promise<unknown>>();

export async function inCopyTurn<T>(
  folder: string,
  work: () => Promise<T>,
): Promise<T> {
  const key = nameOf(folder);
  const mine = (turns.get(key) ?? Promise.resolve()).then(work, work);
  turns.set(key, mine);
  try {
    return await mine;
  } finally {
    if (turns.get(key) === mine) turns.delete(key);
  }
}

// The same name for a folder reached through a link, also while it is not
// there itself.
function nameOf(folder: string): string {
  const outer = dirname(resolve(folder));
  return join(
    existsSync(outer) ? realpathSync(outer) : outer,
    basename(folder),
  );
}
