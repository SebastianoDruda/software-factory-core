import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { stuckOf } from "../src/extensions/factory/builder/decide.ts";
import {
  downloadFailed,
  downloadPause,
  haltedOf,
} from "../src/extensions/factory/builder/halt.ts";
import {
  downloadHalt,
  halt,
  haltComment,
  readHalt,
} from "../src/extensions/factory/builder/halt-note.ts";
import {
  markComment,
  stripMarker,
} from "../src/extensions/factory/builder/protocol.ts";
import { readyOnMain } from "../src/extensions/factory/builder/ready-on-main.ts";

// A stop that asks nothing, and a download that did not come through.

const LOG = `npm error command sh -c node ./script/install
npm error AggregateError [ETIMEDOUT]:
npm error Error: connect ETIMEDOUT 203.0.113.53:443
npm error Node.js v24.24.0`;

test("a download that did not come through is told from any other install error", () => {
  assert.deepEqual(downloadFailed(LOG), { server: "203.0.113.53" });
  assert.deepEqual(
    downloadFailed("npm error getaddrinfo EAI_AGAIN api.nuget.org"),
    { server: "api.nuget.org" },
  );
  assert.deepEqual(
    downloadFailed(
      "npm error code E503\nnpm error 503 Service Unavailable - GET https://registry.npmjs.org/a",
    ),
    { server: "registry.npmjs.org" },
  );
  assert.equal(
    downloadFailed(
      "npm error code EUSAGE\nnpm error Missing: content-type@1.0.5 from lock file",
    ),
    null,
  );
});

test("three tries in ten minutes, then no more; anything said since starts over", () => {
  const now = new Date("2026-01-01T10:00:00Z");
  const thread: { body: string }[] = [];
  const waits: number[] = [];
  for (;;) {
    const pause = downloadPause(thread, now);
    if (!pause) break;
    waits.push((pause.until.getTime() - now.getTime()) / 60_000);
    assert.equal(pause.reason, "download");
    thread.push({ body: pause.comment() });
  }
  assert.deepEqual(waits, [3, 7]);
  thread.push({ body: markComment("Merged.", "merged") });
  assert.ok(downloadPause(thread, now));
});

test("the comment says the sentence first and folds the log, which is read back whole", () => {
  const log = "first line\n````\n  indented --> <b>\nlast";
  const one = downloadHalt("merge", "api.nuget.org", log);
  const body = markComment(haltComment(one), "halted");
  assert.ok(
    body.startsWith("Not merged yet: a download didn't come through.\n\n"),
  );
  assert.match(body, /tried 3 times in 10 minutes; the server api\.nuget\.org/);
  assert.match(body, /<details><summary>Details<\/summary>/);
  assert.deepEqual(readHalt(body), one);
  // In the card's history: the sentence and the line under it, no log.
  assert.equal(
    stripMarker(body),
    "Not merged yet: a download didn't come through.\n\nNothing is wrong with the card. Kobble tried 3 times in 10 minutes; the server api.nuget.org did not answer.",
  );
  assert.deepEqual(readHalt(haltComment(halt("error", "build", ""))), {
    ...halt("error", "build", ""),
  });
});

const card = (stage: "review" | "backlog", ...bodies: string[]) => ({
  number: 3,
  title: "A card",
  url: "https://example.com/3",
  stage,
  closed: false,
  stuck: stage === "backlog",
  thread: bodies.map((body) => ({
    author: "a",
    body,
    at: "2026-01-01T00:00:00Z",
    where: "card" as const,
  })),
});

test("the board says a stopped merge until anything else is said, and a stuck card carries why", () => {
  const why = halt("tests", "merge", "1 test failed");
  const stopped = markComment(haltComment(why), "halted");
  assert.deepEqual(
    haltedOf([card("review", stopped)]).map((one) => one.halt),
    [why],
  );
  assert.deepEqual(
    haltedOf([card("review", stopped, markComment("Merged.", "merged"))]),
    [],
  );
  const build = markComment(
    haltComment(halt("error", "build", "git broke")),
    "failed",
  );
  assert.equal(stuckOf(card("backlog", build))?.halt?.why, "error");
});

// The newest main's packages, as a build takes a card.
async function onMain(output: string, thread: string[], title = "A card") {
  const copy = mkdtempSync(join(tmpdir(), "copy-"));
  writeFileSync(join(copy, "package-lock.json"), "{}");
  mkdirSync(join(copy, "factory"));
  const said: string[] = [];
  const outcome = await readyOnMain(
    {
      card: {
        number: 4,
        title,
        thread: thread.map((body) => ({ body })),
      },
      available: {},
      shell: () => Promise.resolve({ ok: false, output }),
      say: (text: string) => {
        said.push(text);
        return Promise.resolve();
      },
      onActivity: () => undefined,
    } as never,
    copy,
  );
  return { outcome, said };
}

test("the network out: the card pauses, and after the last try stops without a question", async () => {
  await assert.rejects(onMain(LOG, []), { reason: "download" });
  const tried = [1, 2].map(
    () => downloadPause([], new Date(0))?.comment() ?? "",
  );
  const { outcome } = await onMain(LOG, tried);
  assert.equal(outcome.kind, "stop");
  assert.equal("halt" in outcome ? outcome.halt?.why : null, "download");
});

test("packages that don't install for another reason: on their repair card said in a sentence, no waiting", async () => {
  const { outcome, said } = await onMain(
    "npm error Missing: content-type@1.0.5 from lock file",
    [],
    "Repair: the project can't be set up on a fresh copy",
  );
  assert.deepEqual(outcome, { kind: "pass" });
  assert.equal(said.length, 1);
  assert.match(said[0] ?? "", /don't install/);
});
