import assert from "node:assert/strict";
import { test } from "node:test";

import { readHalt } from "../src/extensions/factory/builder/halt-note.ts";
import {
  readNote,
  reasonOf,
} from "../src/extensions/factory/builder/protocol.ts";
import { settled } from "./builder-stage.ts";
import { inReview, lastOf, mainTree } from "./merge-job-stage.ts";
import { mainMoves } from "./merge-stage.ts";

// A merge whose install does not get through: a download is tried again by
// itself, anything else goes to Bolt, and a stop says why without a question.

const NETWORK = "npm error Error: connect ETIMEDOUT 203.0.113.9:443";
const LOCK = "npm error Missing: content-type@1.0.5 from lock file";

// A stage whose `npm ci` fails with `output` while `down()` says so, with a
// clock the test moves.
async function stage(down: () => string | null) {
  let at = Date.parse("2026-01-01T10:00:00Z");
  const now = () => new Date(at);
  // The cards are built first, with a network that works.
  let armed = false;
  const made = await inReview({
    more: {
      now,
      shell: (_cwd, command) => {
        const output = armed && command === "npm ci" ? down() : null;
        return Promise.resolve({ ok: output === null, output: output ?? "" });
      },
    },
    told: { now },
  });
  // Main brings another lock file, so the card's copy installs again.
  await mainMoves(made.folder, "app/package-lock.json", '{"name":"moved"}');
  armed = true;
  const later = async (minutes: number) => {
    at += minutes * 60_000;
    await made.work.refresh();
    await settled(made.work);
  };
  return { ...made, later };
}

test("the server blocked: the card pauses in grey, tries again, and merges by itself", async () => {
  let blocked = true;
  const s = await stage(() => (blocked ? NETWORK : null));
  s.work.merges.add(2, true);
  await settled(s.work);

  const card = () => s.kept.get(2);
  assert.equal(card()?.stage, "review");
  assert.equal(readNote(lastOf(card())), "paused");
  assert.equal(reasonOf(lastOf(card())), "download");
  assert.deepEqual(s.work.merges.of(2), {
    phase: "waiting",
    download: true,
    resolve: false,
  });
  assert.equal(s.work.view().asking?.length, 0);

  blocked = false;
  await s.later(3);
  assert.equal(card()?.stage, "done", lastOf(card()));
});

test("blocked for good: stopped after three tries, no question, and Merge again works", async () => {
  let blocked = true;
  const s = await stage(() => (blocked ? NETWORK : null));
  const before = await mainTree(s.folder);
  s.work.merges.add(2, true);
  await settled(s.work);
  await s.later(3);
  await s.later(7);

  const card = () => s.kept.get(2);
  assert.equal(readNote(lastOf(card())), "halted", lastOf(card()));
  assert.equal(readHalt(lastOf(card()))?.why, "download");
  assert.match(readHalt(lastOf(card()))?.detail ?? "", /ETIMEDOUT/);
  assert.equal(card()?.stage, "review");
  assert.equal(await mainTree(s.folder), before);
  assert.deepEqual(s.prompts, []);
  await s.work.refresh();
  assert.equal(s.work.view().halted?.[0]?.number, 2);
  assert.equal(s.work.view().asking?.length, 0);

  blocked = false;
  s.work.merges.add(2, true);
  await settled(s.work);
  assert.equal(card()?.stage, "done", lastOf(card()));
});

test("a lock file that doesn't fit: no waiting, Bolt gets all npm said", async () => {
  // Fails once, then Bolt's fix holds.
  let broken = true;
  const s = await stage(() => {
    if (!broken) return null;
    broken = false;
    return LOCK;
  });
  s.work.merges.add(2, true);
  await settled(s.work);

  assert.equal(s.kept.get(2)?.stage, "done", lastOf(s.kept.get(2)));
  assert.equal(s.prompts.length, 1);
  assert.match(s.prompts[0] ?? "", /Installing the packages failed/);
  assert.match(s.prompts[0] ?? "", /Missing: content-type@1\.0\.5/);
});

test("still broken after Bolt's fixes: stopped, saying the packages don't install", async () => {
  const s = await stage(() => LOCK);
  s.work.merges.add(2, true);
  await settled(s.work);

  assert.equal(readHalt(lastOf(s.kept.get(2)))?.why, "install");
  // Three fixes, then Mimic reads why it stopped.
  assert.equal(s.prompts.length, 4);
  assert.match(s.prompts[3] ?? "", /The log now:/);
});
