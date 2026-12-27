import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { closeLog, logFolderIn, openLog } from "@software-factory/core";

import { ProjectUpdates } from "../src/updates/project-updates.ts";
import {
  type Kept,
  pretendClaude,
  project,
  settled,
  setUp,
} from "./builder-stage.ts";
import { aProject, startKobble } from "./log-process.ts";

// Kobble started, a card built and an update tried with made-up keys and a
// chat: none of them in the log or the output.

const KEY = "sk-made-up-0123456789abcdefABCDEF";
const TOKEN = "ghp_madeUpMadeUpMadeUp012345";
const CHAT = "Priya said we should drop the blue button";
const SECRETS = [KEY, TOKEN, "Priya", "blue button", "key="];

const logOf = (home: string) =>
  readdirSync(logFolderIn(home))
    .filter((name) => name.endsWith(".jsonl"))
    .map((name) => readFileSync(join(logFolderIn(home), name), "utf8"))
    .join("");

const clean = (text: string) => {
  for (const secret of SECRETS)
    assert.ok(!text.includes(secret), `"${secret}" is in: ${text}`);
};

test(
  "starting Kobble writes no key, in its window or its log",
  { skip: process.platform === "win32" },
  async () => {
    const home = mkdtempSync(join(tmpdir(), "secrets-"));
    const kobble = await startKobble(home, aProject(), ["--no-open"], {
      MADE_UP_API_KEY: KEY,
      GH_TOKEN: TOKEN,
    });
    kobble.child.kill("SIGTERM");
    await kobble.ended;
    assert.match(kobble.said(), /Kobble for \d/);
    assert.match(kobble.said(), /Kobble stopped: It was told to stop/);
    clean(kobble.said());
    clean(logOf(home));
  },
);

test("a build and an update write no key and no words from a chat", async (t) => {
  const home = mkdtempSync(join(tmpdir(), "secrets-build-"));
  openLog({ home });
  t.after(closeLog);
  const { copy } = await project();
  const kept = new Map<number, Kept>([
    [
      2,
      {
        title: CHAT,
        stage: "todo",
        body: `${CHAT}. API_KEY=${KEY}`,
        comments: [{ author: "Priya", body: CHAT, at: "", where: "card" }],
      },
    ],
  ]);
  const { claude } = pretendClaude(() => {
    throw new Error(`No "${CHAT}" with token ${TOKEN} and ${KEY}`);
  });
  const staged = setUp(kept, claude, copy, []);
  staged.work.switch("build", true, "on the Factory page");
  await settled(staged.work);
  const updates = new ProjectUpdates({
    root: join(home, "shop"),
    branch: "main",
    git: (args) =>
      Promise.resolve({
        ok: args[0] !== "fetch",
        log: [`https://me:${TOKEN}@host`],
      }),
  });
  await updates.update();
  const said = logOf(home);
  assert.match(said, /card\.retried/);
  clean(said);
});
