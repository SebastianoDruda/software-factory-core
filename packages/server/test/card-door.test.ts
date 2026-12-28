import assert from "node:assert/strict";
import { mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import type { Claude, RunOptions } from "@software-factory/core";

import { askDoor, CARD_DOOR, withCardDoor } from "../src/cards/door.ts";

// A Codex builder cannot sign in to GitHub: Kobble reads and files its cards.

const copy = realpathSync(mkdtempSync(join(tmpdir(), "card-door-")));
writeFileSync(join(copy, "body.md"), "words\n");
writeFileSync(join(copy, ".env"), "SECRET=abc\n");

test("the builder reads and files cards through Kobble, and nothing else of its doing", async () => {
  const ran: string[][] = [];
  const said: { code: number; line: string }[] = [];
  const codex: Claude = {
    run: async (options: RunOptions) => {
      const door = options.env?.[CARD_DOOR] ?? "";
      for (const args of [
        ["show", "7"],
        ["new", "A title", "--body-file", "body.md"],
        ["move", "7", "ready"],
        ["new", "A title", "--body-file", "/etc/hostname"],
        ["new", "A title", "--body-file=.env"],
        // Of a file named twice the last is read, so it is the one judged.
        ["new", "T", "--body-file", "body.md", "--body-file", "/etc/hostname"],
      ]) {
        const lines: string[] = [];
        const code = await askDoor(door, args, (line) => lines.push(line));
        said.push({ code, line: lines.join(" ") });
      }
      return { ok: true, text: "" };
    },
  };
  await withCardDoor(codex, (args, cwd, out) => {
    ran.push(args);
    out(`ran in ${cwd}`);
    return Promise.resolve(0);
  }).run({
    cwd: copy,
    prompt: "",
    readOnly: false,
    codexFullAccess: true,
    onActivity: () => undefined,
  });
  assert.deepEqual(ran, [
    ["show", "7"],
    // The words of the copy's file: Kobble runs in another folder.
    ["new", "--body=words\n", "A title"],
  ]);
  assert.deepEqual(
    said.map(({ code }) => code),
    [0, 0, 1, 1, 1, 1],
  );
  assert.equal(said[0]?.line, `ran in ${copy}`);
  assert.match(said[2]?.line ?? "", /Only `card list`/);
});
