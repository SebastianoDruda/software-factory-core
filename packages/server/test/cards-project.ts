// A project whose factory is on the stand-in GitHub board, and the card
// command run in it, for the tests of the card commands.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { GIT } from "@software-factory/knowledge-base";

import { cardCommand } from "../src/cards/command.ts";
import type { Cli } from "../src/github-cli.ts";
import { githubAddOn } from "../src/extensions/github/index.ts";
import { BOARD } from "./pretend-github.ts";

// A project with its factory on the stand-in board, and an origin (a bare
// repository here) that has the branch factory/issue-3.
export function cardsProject(tracker = "github"): string {
  const home = mkdtempSync(join(tmpdir(), "cards-"));
  const origin = join(home, "origin.git");
  const folder = join(home, "shop");
  const git = (cwd: string, ...args: string[]) => {
    const ran = spawnSync(GIT, args, { cwd, encoding: "utf8" });
    assert.equal(ran.status, 0, ran.stderr);
  };
  mkdirSync(origin);
  git(origin, "init", "-q", "--bare");
  mkdirSync(join(folder, "factory"), { recursive: true });
  git(folder, "init", "-q");
  git(folder, "config", "user.email", "o@acme.test");
  git(folder, "config", "user.name", "Owner");
  git(folder, "remote", "add", "origin", origin);
  writeFileSync(
    join(folder, "factory", "factory.json"),
    JSON.stringify({ name: "Acme", tracker }),
  );
  writeFileSync(
    join(folder, "factory", "board.json"),
    JSON.stringify({
      github: BOARD,
    }),
  );
  git(folder, "add", ".");
  git(folder, "commit", "-q", "-m", "Factory");
  git(folder, "push", "-q", "origin", "HEAD:refs/heads/factory/issue-3");
  return folder;
}

export async function card(folder: string, cli: Cli, ...args: string[]) {
  const lines: string[] = [];
  const code = await cardCommand(args, [githubAddOn(cli)], folder, (line) =>
    lines.push(line),
  );
  return { code, said: lines.join("\n") };
}
