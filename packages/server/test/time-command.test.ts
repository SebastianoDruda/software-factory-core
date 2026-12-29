import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";

import { GIT } from "@software-factory/knowledge-base";

import { GO_ON, timeHere } from "../src/timing/command.ts";
import { answerTo, figures } from "../src/timing/figures.ts";
import { takeTurn } from "../src/timing/turn.ts";

async function freePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const { port } = server.address() as { port: number };
  await new Promise((done) => server.close(done));
  return port;
}

// A project whose main waits 300 ms and whose card waits 50 ms; each run says
// which version it was in `order`.
function project(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), "time-"));
  t.after(() => {
    rmSync(root, { recursive: true, force: true });
  });
  const git = (...args: string[]) =>
    execFileSync(GIT, ["-C", join(root, "work"), ...args], {
      stdio: "ignore",
    });
  execFileSync(GIT, [
    "init",
    "-q",
    "--bare",
    "-b",
    "main",
    join(root, "origin"),
  ]);
  execFileSync(GIT, ["clone", "-q", join(root, "origin"), join(root, "work")], {
    stdio: "ignore",
  });
  const work = join(root, "work");
  const order = join(root, "order");
  git("config", "user.email", "a@example.com");
  git("config", "user.name", "A");
  const commit = (ms: number, version: string) => {
    writeFileSync(
      join(work, "slow.mjs"),
      `import { appendFileSync } from "node:fs";
appendFileSync(${JSON.stringify(order)}, "${version} ");
await new Promise((done) => setTimeout(done, ${ms}));
`,
    );
    git("add", "-A");
    git("commit", "-qm", version);
  };
  mkdirSync(join(work, "factory"));
  writeFileSync(join(work, "factory", "factory.json"), "{}\n");
  writeFileSync(join(work, ".gitignore"), "factory/scratch/\n");
  git("checkout", "-qb", "main");
  commit(300, "before");
  git("push", "-q", "origin", "main");
  git("checkout", "-qb", "card");
  commit(50, "card");
  return { work, order, git, commit };
}

const run = async (
  work: string,
  port: number,
  more: { budgetMs?: number; words?: string[]; promise?: string } = {},
) => {
  const lines: string[] = [];
  const code = await timeHere(
    work,
    { words: more.words ?? ["node slow.mjs"], promise: more.promise ?? "30" },
    (line) => lines.push(line),
    { port, pollMs: 20, ...(more.budgetMs ? { budgetMs: more.budgetMs } : {}) },
  );
  return { code, said: lines.join("\n") };
};

test("a timing runs both versions in turns, keeps the answer while the code is unchanged, and times anew after a change", async (t) => {
  const { work, order, git, commit } = project(t);
  const port = await freePort();
  const first = await run(work, port);
  assert.equal(first.code, 0, first.said);
  assert.match(first.said, /clearly reaches it\. On the card's page: Works/);
  const turns = "before card before card before card ";
  assert.equal(readFileSync(order, "utf8"), turns);

  // Docs and Kobble's own files are no change to the product.
  writeFileSync(join(work, "NOTES.md"), "x\n");
  git("add", "-A");
  git("commit", "-qm", "docs");
  const kept = await run(work, port);
  assert.match(kept.said, /not timed again/);
  assert.equal(readFileSync(order, "utf8"), turns);
  assert.match((await run(work, port, { words: [] })).said, /figures hold/);

  writeFileSync(join(work, "slow.mjs"), "// uncommitted\n");
  assert.match((await run(work, port)).said, /commit your changes first/);
  git("checkout", "--", "slow.mjs");
  commit(400, "slower");
  assert.match((await run(work, port, { words: [] })).said, /changed since/);
  const slower = await run(work, port);
  assert.match(slower.said, /clearly falls short\. On the card's page: Failed/);
});

test("a timing leaves alone the packages the copy itself never installed", async (t) => {
  const { work, git } = project(t);
  // A lock file with nothing beside it: `npm ci` there would fail.
  mkdirSync(join(work, "starter"));
  writeFileSync(join(work, "starter", "package-lock.json"), "{}\n");
  git("add", "-A");
  git("commit", "-qm", "starter");
  const got = await run(work, await freePort());
  assert.equal(got.code, 0, got.said);
});

test("a call that runs out of time says so, and the same command goes on", async (t) => {
  const { work, order } = project(t);
  const port = await freePort();
  const first = await run(work, port, { budgetMs: 1 });
  assert.equal(first.code, GO_ON);
  assert.match(first.said, /Timed 1 of 6 runs: run the same command again/);
  let last = first;
  while (last.code === GO_ON) last = await run(work, port, { budgetMs: 1 });
  assert.equal(last.code, 0, last.said);
  assert.equal(readFileSync(order, "utf8"), "before card ".repeat(3));
});

test("a command that fails in one version measures nothing", async (t) => {
  const { work } = project(t);
  const got = await run(work, await freePort(), { words: ["node no.mjs"] });
  assert.equal(got.code, 1);
  assert.match(got.said, /failed before the card/);
});

test("the second of two timings begins only after the first ends", async () => {
  const port = await freePort();
  const said: string[] = [];
  const ask = (who: string, waitMs = 5000) =>
    takeTurn({ who, out: (line) => said.push(line), waitMs, pollMs: 10, port });
  const first = await ask("card-1");
  assert.ok(first);
  assert.equal(await ask("card-2", 50), null);
  assert.match(said.join(), /running on this computer \(card-1\): waiting/);
  let began = false;
  const second = ask("card-2").then((turn) => {
    began = true;
    return turn;
  });
  await new Promise((done) => setTimeout(done, 80));
  assert.equal(began, false);
  await first.release();
  await (await second)?.release();
  assert.equal(began, true);
});

test("a timing stopped half way does not block the next one", async (t) => {
  const port = await freePort();
  const turn = new URL("../src/timing/turn.ts", import.meta.url).href;
  const holder = spawn(process.execPath, [
    "--experimental-strip-types",
    "--input-type=module",
    "-e",
    `import { takeTurn } from ${JSON.stringify(turn)};
await takeTurn({ who: "gone", out: () => {}, waitMs: 1000, port: ${port} });
console.log("held");`,
  ]);
  t.after(() => {
    holder.kill("SIGKILL");
  });
  await new Promise((done) => holder.stdout.once("data", done));
  const ask = (waitMs: number) =>
    takeTurn({ who: "next", out: () => {}, waitMs, pollMs: 10, port });
  assert.equal(await ask(30), null);
  holder.kill("SIGKILL");
  const next = await ask(5000);
  assert.ok(next);
  await next.release();
});

test("the answer: every turn reaches it, none does, or they spread too much", () => {
  const before = [100, 100, 100];
  assert.equal(answerTo({ before, card: [60, 55, 58] }, 40), "works");
  assert.equal(answerTo({ before, card: [75, 77, 76] }, 40), "failed");
  assert.equal(answerTo({ before, card: [55, 80, 58] }, 40), "unclear");
  assert.equal(answerTo({ before, card: [90, 92, 91] }, 0), "works");
  // A few percent is what two runs of the same code differ by.
  assert.equal(answerTo({ before, card: [99, 98, 97] }, 0), "failed");
  assert.equal(Math.round(figures({ before, card: [60, 55, 58] }).gain), 42);
});
