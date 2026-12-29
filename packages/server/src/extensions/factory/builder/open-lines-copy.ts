// The copy Run the checks tries a card in: the pull request's newest commit,
// detached, in a folder of its own beside the builder's copies, with the
// project's packages. Taken away when the run is over. Never the card's own
// copy, the owner's folder or branch.

import { existsSync } from "node:fs";
import { join } from "node:path";

import { type Available, run } from "@software-factory/core";
import { GIT } from "@software-factory/knowledge-base";

import { bringPackages } from "../../../prototypes/packages.ts";
import { Refused } from "../../../refused.ts";
import { versionOf } from "../try-it/copy.ts";
import { removeCardFolder } from "./card-folders.ts";
import type { Shell } from "./checks.ts";
import { settingsForCopy } from "./copy-addresses.ts";
import { stopLeftovers } from "./leftovers.ts";
import { readyCopy } from "./shared-builds.ts";

export type OpenCopy = {
  path: string;
  commit: string;
  // The pull request's newest commit now.
  head: () => Promise<string>;
  remove: () => Promise<void>;
};

export type OpenCopies = (
  number: number,
  onActivity: (line: string) => void,
) => Promise<OpenCopy>;

export function openCopies({
  project,
  copies,
  available,
  shell,
}: {
  project: string;
  copies: string;
  available: Available;
  shell?: Shell;
}): OpenCopies {
  return async (number, onActivity) => {
    const path = join(copies, `checks-${String(number)}`);
    const remove = async () => {
      await removeCardFolder(project, path, { keepData: false });
    };
    // What a run cut off left here.
    await stopLeftovers(path);
    if (existsSync(path)) await remove();
    const commit = await versionOf(project, number);
    await run(GIT, [
      "-C",
      project,
      "worktree",
      "add",
      "--detach",
      path,
      commit,
    ]);
    try {
      await bringPackages(project, path);
      settingsForCopy(path, available);
      const made = await readyCopy(path, {
        available,
        onActivity,
        ...(shell ? { shell } : {}),
      });
      if (!made.ok)
        throw new Refused("The copy's packages could not be installed.");
    } catch (error) {
      await remove();
      throw error;
    }
    return { path, commit, head: () => versionOf(project, number), remove };
  };
}
