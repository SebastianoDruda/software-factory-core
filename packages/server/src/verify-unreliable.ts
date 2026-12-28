// The checks before a push go by the same rule as a card's (checks/alone.ts):
// when all that failed is a test in a file the branch did not change, and that
// file passes when it runs again alone, the push goes on and the test gets a
// card in the Backlog. Without it one unlucky test cost a whole run of all
// tests.

import { execFileSync } from "node:child_process";

import type { Product } from "@software-factory/core";
import { GIT } from "@software-factory/knowledge-base";

import type { Cards } from "./cards/cards.ts";
import { passedAlone } from "./checks/alone.ts";
import type { Shell } from "./checks/shell.ts";
import { fileUnreliable, nameOfTest } from "./checks/unreliable-card.ts";

// A product's check that failed, with what it said.
export type FailedVerify = {
  product: Product;
  name: string;
  command: string;
  output: string;
};

export type PushExcuse = {
  // The project's folder and the commits pushed from it.
  project: string;
  shas: string[];
  shell: Shell;
  out: (line: string) => void;
  // The board's cards; none when there is no board to file on.
  cards?: () => Cards;
};

// The failed checks that stay failed.
export async function pastUnreliablePush(
  { project, shas, shell, out, cards }: PushExcuse,
  failed: FailedVerify[],
): Promise<FailedVerify[]> {
  const changed = branchFiles(project, shas);
  if (changed === null) return failed;
  const left: FailedVerify[] = [];
  for (const check of failed) {
    const { testFile } = check.product.commands;
    const tests = await passedAlone(
      { copy: project, changed, shell, onActivity: out },
      {
        folder: check.product.folder,
        output: check.output,
        ...(testFile ? { testFile } : {}),
      },
    );
    if (tests === null) {
      left.push(check);
      continue;
    }
    for (const test of tests) {
      out(`It passed alone, so the push goes on: ${nameOfTest(test)}`);
      await told(test, cards, out);
    }
  }
  return left;
}

// Files the test's card; a push never fails for want of a board.
async function told(
  test: Parameters<typeof fileUnreliable>[1],
  cards: PushExcuse["cards"],
  out: (line: string) => void,
): Promise<void> {
  if (!cards) return;
  try {
    await fileUnreliable(cards(), test, "a push", out);
  } catch (error) {
    out(
      `Its card could not be filed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

// Every file the pushed branches change from the remote's main one, also in
// commits pushed before; null when it cannot be told, so nothing is excused.
function branchFiles(project: string, shas: string[]): string[] | null {
  const git = (...args: string[]) =>
    execFileSync(GIT, args, {
      cwd: project,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
  for (const base of ["origin/HEAD", "origin/main", "origin/master"])
    try {
      return shas.flatMap((sha) =>
        git("diff", "--name-only", "--relative", `${base}...${sha}`)
          .split("\n")
          .filter((file) => file !== ""),
      );
    } catch {
      // Not there: the next name.
    }
  return null;
}
