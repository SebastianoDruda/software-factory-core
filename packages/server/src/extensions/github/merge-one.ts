// One pull request merged: only the commit that was checked, when one is
// named.

import { BRANCH_MOVED } from "../../code-host.ts";
import { Refused } from "../../refused.ts";

type Json = <T>(args: string[]) => Promise<T>;

// Merges the pull request the first way the repository allows; the commit
// that merged it.
export async function merge(
  gh: (args: string[]) => Promise<string>,
  json: Json,
  which: string[],
  head?: string,
): Promise<string> {
  try {
    await mergeAllowed(gh, which, head ? ["--match-head-commit", head] : []);
  } catch (error) {
    if (head) await unmoved(json, which, head);
    throw error;
  }
  const merged = await json<{ mergeCommit: { oid: string } | null }>([
    "pr",
    "view",
    ...which,
    "--json",
    "mergeCommit",
  ]);
  if (!merged.mergeCommit)
    throw new Error("GitHub did not say which commit merged it.");
  return merged.mergeCommit.oid;
}

// GitHub turns down a merge of a branch that moved in its own words.
async function unmoved(
  json: Json,
  which: string[],
  head: string,
): Promise<void> {
  const now = await json<{ headRefOid?: string }>([
    "pr",
    "view",
    ...which,
    "--json",
    "headRefOid",
    // Not answered: the merge's own refusal is the one to pass on.
  ]).catch(() => null);
  if (now?.headRefOid && now.headRefOid !== head)
    throw new Refused(BRANCH_MOVED);
}

// A repository may allow only some ways of merging: a merge commit first,
// then a squash, then a rebase; the last refusal when none is allowed.
async function mergeAllowed(
  gh: (args: string[]) => Promise<string>,
  which: string[],
  only: string[],
): Promise<void> {
  let refused: unknown = null;
  for (const way of ["--merge", "--squash", "--rebase"]) {
    try {
      await gh(["pr", "merge", ...which, way, ...only]);
      return;
    } catch (error) {
      refused = error;
    }
  }
  throw refused;
}
