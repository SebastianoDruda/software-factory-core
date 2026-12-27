import assert from "node:assert/strict";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";

import type { Cards } from "../src/cards/cards.ts";
import {
  ANSWER_PATH,
  Connect,
  type ConnectView,
} from "../src/extensions/releases/connect.ts";
import { type Looked, lookWith } from "../src/extensions/releases/look.ts";
import { hasOwnWay } from "../src/extensions/releases/own-way.ts";
import { empty, routesOf } from "./releases-world.ts";

// Connecting Ship to the way a project deploys already: when it is looked
// for, what is asked, and what yes and no leave behind.

const made: string[] = [];
after(() => {
  for (const folder of made) rmSync(folder, { recursive: true, force: true });
});

function write(project: string, path: string, text: string) {
  const file = join(project, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}

const company = (more: object = {}) =>
  JSON.stringify({
    name: "Acme",
    about: "Sells tools.",
    tracker: "github",
    extensions: [],
    without: [],
    kits: [],
    products: ["shop"],
    ...more,
  });

function project(files: Record<string, string> = {}) {
  const folder = mkdtempSync(join(tmpdir(), "connect-"));
  made.push(folder);
  write(folder, "factory/factory.json", company());
  for (const [path, text] of Object.entries(files)) write(folder, path, text);
  return folder;
}

const SCRIPT = {
  kind: "script" as const,
  command: "./scripts/deploy.sh",
  says: {
    en: "I found a script that brings the backend to its server.",
    it: "Ho trovato uno script.",
    de: "Ich habe ein Skript gefunden.",
  },
  today: { en: "Today it goes live after every merge.", it: "i", de: "d" },
};

function connect(folder: string, found: Looked = SCRIPT) {
  const looks: number[] = [];
  const cards: { title: string; body: string; stage?: string }[] = [];
  const changes: number[] = [];
  const carded: number[] = [];
  const one = new Connect({
    project: folder,
    look: () => {
      looks.push(1);
      return Promise.resolve(found);
    },
    cards: () =>
      ({
        create: (title: string, body: string, stage?: string) => {
          cards.push({ title, body, stage });
          return Promise.resolve({ number: 41 });
        },
      }) as unknown as Cards,
    carded: () => carded.push(1),
    changed: () => changes.push(1),
  });
  const looked = async () => {
    one.start();
    await new Promise((resolve) => setImmediate(resolve));
  };
  return { one, looks, cards, carded, looked };
}

const view = (over: Partial<ConnectView>): ConnectView => ({
  begun: true,
  offer: false,
  line: null,
  ...over,
});

test("a project with a release.after hook or a workflow that starts from a release is never asked", async () => {
  const own: Record<string, string>[] = [
    { "factory/factory.json": company({ release: { after: "true" } }) },
    { ".github/workflows/a.yml": "on: release\njobs: {}\n" },
    { ".github/workflows/a.yml": "on: [push, release]\njobs: {}\n" },
    {
      ".github/workflows/a.yaml":
        "on:\n  release:\n    types: [published]\njobs: {}\n",
    },
    {
      ".github/workflows/a.yml": "on:\n  push:\n    tags: ['v*']\njobs: {}\n",
    },
  ];
  for (const files of own) {
    const folder = project(files);
    assert.equal(hasOwnWay(folder), true, JSON.stringify(files));
    const { one, looks, looked } = connect(folder);
    await looked();
    assert.equal(looks.length, 0);
    assert.deepEqual(one.view("1.0.0"), view({}));
  }
});

test("a workflow for merges or pull requests, or one that cannot be read, is no way of its own", () => {
  const folder = project({
    ".github/workflows/ci.yml":
      "on:\n  push:\n    branches: [main]\n  pull_request:\njobs: {}\n",
    ".github/workflows/word.yml": "on: push\n",
    ".github/workflows/broken.yml": "on: [release\n",
    ".github/workflows/empty.yml": "",
  });
  assert.equal(hasOwnWay(folder), false);
});

test("nothing is looked for until somebody presses; then it asks", async () => {
  const { one, looks, looked } = connect(project());
  assert.deepEqual(one.view(null), view({ begun: false }));
  assert.equal(looks.length, 0);
  await looked();
  assert.equal(looks.length, 1);
  assert.deepEqual(one.view(null), view({ line: SCRIPT }));
});

test("while it looks, the page says so, and a second press starts nothing", () => {
  const { one, looks } = connect(project());
  one.start();
  one.start();
  assert.deepEqual(one.view(null), view({ line: { kind: "looking" } }));
  assert.equal(looks.length, 1);
});

test("yes makes a card in To do, kept where another computer reads it, and it is not asked again", async () => {
  const folder = project();
  const { one, cards, carded, looked } = connect(folder);
  await looked();
  await one.give(true);
  assert.equal(cards.length, 1);
  // The board is read again, so the card shows in To do at once.
  assert.equal(carded.length, 1);
  assert.equal(cards[0]?.stage, "todo");
  assert.match(cards[0].body, /release\.after/);
  assert.match(cards[0].body, /FACTORY_TAG/);
  assert.match(cards[0].body, /take that automatic start away/);
  assert.match(readFileSync(join(folder, ANSWER_PATH), "utf8"), /card #41/);
  const line = { kind: "card", card: 41 } as const;
  assert.deepEqual(one.view("1.0.0"), view({ line }));
  // Another computer has the memory only.
  const other = project({
    [ANSWER_PATH]: readFileSync(join(folder, ANSWER_PATH), "utf8"),
  });
  assert.deepEqual(connect(other).one.view(null), view({ line }));
  await assert.rejects(one.give(true), /nothing to answer/);
  assert.equal(cards.length, 1);
});

test("no leaves everything as it is; only Connect a script looks again", async () => {
  const folder = project();
  const { one, cards, looks, looked } = connect(folder);
  await looked();
  await one.give(false);
  assert.equal(cards.length, 0);
  assert.deepEqual(one.view(null), view({ offer: true }));
  assert.equal(looks.length, 1);
  const other = project({
    [ANSWER_PATH]: readFileSync(join(folder, ANSWER_PATH), "utf8"),
  });
  assert.deepEqual(connect(other).one.view(null), view({ offer: true }));
  await looked();
  assert.deepEqual(one.view(null), view({ line: SCRIPT }));
});

test("a project that has shipped before is offered Connect a script, and nothing shows by itself", () => {
  const { one, looks } = connect(project());
  assert.deepEqual(one.view("1.2.0"), view({ begun: false, offer: true }));
  assert.equal(looks.length, 0);
});

test("with nothing found, one line says so until the next release", async () => {
  const { one, looked } = connect(project(), { kind: "nothing" });
  await looked();
  const line = { kind: "nothing" } as const;
  assert.deepEqual(one.view(null), view({ offer: true, line }));
  one.shipped();
  assert.deepEqual(one.view("0.1.0"), view({ offer: true }));
});

test("a look that could not be done says so, also after the factory stopped during it", async () => {
  const folder = project();
  const failed = { kind: "failed" } as const;
  const { one, looked } = connect(folder, failed);
  await looked();
  assert.deepEqual(one.view(null), view({ line: failed }));
  connect(folder).one.start();
  const after = connect(folder).one;
  assert.deepEqual(after.view(null), view({ line: failed }));
  after.shipped();
  assert.deepEqual(after.view("0.1.0"), view({ offer: true }));
});

test("Parcel only reads, and an answer it cannot use counts as failed", async () => {
  const asked: unknown[] = [];
  const answering = (ok: boolean, text: string) =>
    lookWith(
      {
        run: (options) => {
          asked.push([options.readOnly, options.tools]);
          return Promise.resolve({ ok, text, error: "" });
        },
      },
      ".",
    )();
  assert.deepEqual(await answering(true, 'Looked. {"found": false}'), {
    kind: "nothing",
  });
  const script = {
    command: SCRIPT.command,
    says: SCRIPT.says,
    today: SCRIPT.today,
  };
  assert.deepEqual(
    await answering(true, JSON.stringify({ found: true, ...script })),
    SCRIPT,
  );
  const twoLines = { found: true, ...script, command: "a\nrm -rf /" };
  assert.deepEqual(await answering(true, JSON.stringify(twoLines)), {
    kind: "failed",
  });
  assert.deepEqual(await answering(false, ""), { kind: "failed" });
  assert.deepEqual(asked[0], [true, ["Read", "Grep", "Glob"]]);
});

test("opening Shipping asks no kobold; pressing does, and without AI the page still works", async () => {
  const { get, call, seen } = routesOf(empty(), "fails");
  const before = await get();
  assert.ok(before.connected);
  assert.equal(before.connect.begun, false);
  assert.equal(seen.length, 0);
  await call("POST /api/releases/connect", {});
  await new Promise((resolve) => setImmediate(resolve));
  await new Promise((resolve) => setImmediate(resolve));
  const then = await get();
  assert.ok(then.connected);
  assert.equal(seen.length, 1);
  assert.deepEqual(then.connect.line, { kind: "failed" });
  await assert.rejects(
    call("POST /api/releases/connect/answer", { answer: "maybe" }),
    /yes or no/,
  );
});
