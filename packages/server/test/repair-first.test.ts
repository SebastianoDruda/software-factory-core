import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { run } from "@software-factory/core";

import type { Card, Cards } from "../src/cards/cards.ts";
import type { LineTools } from "../src/extensions/factory/builder/line-tools.ts";
import { readyOnMain } from "../src/extensions/factory/builder/ready-on-main.ts";
import { Paused } from "../src/extensions/factory/builder/usage-limit.ts";
import {
  isMainsOwn,
  isRepair,
  repairFirst,
} from "../src/extensions/factory/builder/repair-first.ts";

// When the newest main itself can't be set up or started, one card repairs it
// and every card that meets it waits behind that one.

// A copy with a lock file, on a branch of its own from origin/main.
async function copyOfMain() {
  const copy = mkdtempSync(join(tmpdir(), "repair-"));
  const git = (...args: string[]) =>
    run("git", [
      "-C",
      copy,
      "-c",
      "user.name=t",
      "-c",
      "user.email=t@t",
      ...args,
    ]);
  await git("init", "-q", "-b", "main");
  writeFileSync(join(copy, "package-lock.json"), "{}");
  await git("add", ".");
  await git("commit", "-qm", "start");
  await git("update-ref", "refs/remotes/origin/main", "HEAD");
  const built = async () => {
    writeFileSync(join(copy, "new.ts"), "export {};\n");
    await git("add", ".");
    await git("commit", "-qm", "built");
  };
  return { copy, built };
}

// A board kept here: what was made, moved and tied together.
function board() {
  const all: Card[] = [];
  const did: string[] = [];
  const cards = {
    list: () => Promise.resolve(all),
    create: (title: string, text: string, stage: string) => {
      const number = 100 + all.length;
      all.push({ number, title, closed: false } as Card);
      did.push(`made ${String(number)} in ${stage}`);
      return Promise.resolve({ number });
    },
    place: (number: number, after: number | null) => {
      did.push(`placed ${String(number)} after ${String(after)}`);
      return Promise.resolve();
    },
    dependOn: (number: number, on: number) => {
      did.push(`${String(number)} waits for ${String(on)}`);
      return Promise.resolve();
    },
    move: (number: number, stage: string) => {
      did.push(`${String(number)} to ${stage}`);
      return Promise.resolve();
    },
  } as unknown as Cards;
  return { cards, did, all };
}

function toolsFor(
  copy: string,
  cards: Cards,
  { number = 7, title = "A wish", output = "npm error ERESOLVE" } = {},
) {
  const said: string[] = [];
  const tools = {
    card: { number, title, thread: [] },
    cards,
    at: { name: "copy", build: () => Promise.resolve({ path: copy }) },
    codeHost: { baseBranch: () => Promise.resolve("main") },
    available: { kits: [], extensions: [] },
    shell: () => Promise.resolve({ ok: false, output }),
    say: (text: string, note: string) => {
      said.push(`${note}: ${text}`);
      return Promise.resolve();
    },
    onActivity: () => undefined,
  } as unknown as LineTools;
  return { tools, said };
}

test("main that can't be set up gets one repair card, first in line, and the cards wait for it", async () => {
  const { copy } = await copyOfMain();
  const { cards, did, all } = board();
  const { tools, said } = toolsFor(copy, cards);
  assert.deepEqual(await readyOnMain(tools, copy), { kind: "left" });
  assert.deepEqual(did, [
    "made 100 in todo",
    "placed 100 after null",
    "7 waits for 100",
    "7 to todo",
  ]);
  assert.match(said[0] ?? "", /^moved-back: This card waits for #100\./);
  assert.ok(isRepair(all[0]?.title ?? ""));

  // The next card that meets it waits for the same one.
  await readyOnMain(toolsFor(copy, cards, { number: 8 }).tools, copy);
  assert.equal(all.length, 1);
  assert.deepEqual(did.slice(-2), ["8 waits for 100", "8 to todo"]);
});

test("the repair itself goes on, with what failed for Bolt", async () => {
  const { copy } = await copyOfMain();
  const { cards, did, all } = board();
  await repairFirst(toolsFor(copy, cards).tools, "setUp", "broken");
  const before = did.length;
  const { tools } = toolsFor(copy, cards, {
    number: 100,
    title: all[0]?.title ?? "",
  });
  assert.deepEqual(await readyOnMain(tools, copy), { kind: "pass" });
  assert.equal(did.length, before);
});

test("what a card built may be what broke it: Bolt fixes it there", async () => {
  const { copy, built } = await copyOfMain();
  await built();
  const { cards, did } = board();
  const { tools } = toolsFor(copy, cards);
  assert.equal(await isMainsOwn(tools), false);
  assert.deepEqual(await readyOnMain(tools, copy), { kind: "pass" });
  assert.deepEqual(did, []);
});

test("a download that did not come through is no repair: the card pauses", async () => {
  const { copy } = await copyOfMain();
  const { cards, did } = board();
  const output = "npm error code ENOTFOUND\nnpm error network registry";
  const { tools } = toolsFor(copy, cards, { output });
  await assert.rejects(readyOnMain(tools, copy), Paused);
  assert.deepEqual(did, []);
});
