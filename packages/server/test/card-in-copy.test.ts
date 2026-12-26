import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { KobbleStore, run } from "@software-factory/core";

import { cardCommand } from "../src/cards/command.ts";
import { saveBoard } from "../src/connect/board-file.ts";
import { localCards } from "../src/extensions/local/cards.ts";
import { localAddOn, localBoard } from "../src/extensions/local/index.ts";

// A board kept on this computer is in the project's own folder, which git
// ignores: a card command run in a copy of the project (a git worktree, as
// Bolt and Mimic work in) uses the project's board.

async function projectAndCopy(inside: string) {
  const top = mkdtempSync(join(tmpdir(), "in-copy-"));
  const project = join(top, "project");
  const factory = join(project, inside, "factory");
  mkdirSync(factory, { recursive: true });
  writeFileSync(
    join(factory, "factory.json"),
    JSON.stringify({ name: "Acme", tracker: "local" }),
  );
  writeFileSync(join(project, ".gitignore"), "board.json\ncards/\n");
  const git = (...args: string[]) =>
    run("git", [
      "-C",
      project,
      "-c",
      "user.name=t",
      "-c",
      "user.email=t@t",
      ...args,
    ]);
  await run("git", ["init", "--quiet", "-b", "main", project]);
  await git("add", ".");
  await git("commit", "--quiet", "-m", "start");
  saveBoard(factory, { local: localBoard(join(top, "home")) });
  const cards = localCards(() => new KobbleStore(factory));
  await cards.create("The card being built", "", "doing");
  const copy = join(top, "card-1");
  await git("worktree", "add", "--quiet", "--detach", copy);
  return { cards, copy: join(copy, inside) };
}

async function card(folder: string, args: string[]) {
  const lines: string[] = [];
  const code = await cardCommand(args, [localAddOn()], folder, (line) => {
    lines.push(line);
  });
  return { code, said: lines.join("\n") };
}

for (const inside of ["", "apps/shop"])
  test(`card new in a copy lands in the project's Backlog (factory in "${inside}")`, async () => {
    const { cards, copy } = await projectAndCopy(inside);

    const made = await card(copy, [
      "new",
      "Noticed a fault",
      "--found-while",
      "1",
    ]);

    assert.equal(made.code, 0, made.said);
    const found = await cards.show(2);
    assert.equal(found.title, "Noticed a fault");
    assert.equal(found.stage, "backlog");
    assert.match(found.body, /Found while working on #1\./);
    assert.match(
      (await cards.show(1)).comments.at(-1)?.body ?? "",
      /Noticed while working on this: #2\./,
    );
    assert.match((await card(copy, ["list"])).said, /Noticed a fault/);
  });
