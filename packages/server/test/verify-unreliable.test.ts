import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { GIT } from "@software-factory/knowledge-base";

import type { Cards } from "../src/cards/cards.ts";
import { verifyPushed } from "../src/verify-command.ts";
import { factoryWithProducts, kit } from "./products-stage.ts";

// One unlucky test does not stop a push: its file runs again alone, by the
// same rule as for a card.

const FAILS = "test/slow.test.ts";
const SAID = `✖ answers in time (2007.1ms)
ℹ tests 3
ℹ pass 2
ℹ fail 1
ℹ cancelled 0

✖ failing tests:

test at ${FAILS}:12:1
✖ answers in time (2007.1ms)
  AssertionError: too late
`;

// A branch pushed from a project whose app has a test file; the app's check
// says `output` and fails, and the file alone passes when `alone` says so.
async function push(
  options: {
    alone?: boolean;
    output?: string;
    changes?: string;
    remote?: boolean;
    cards?: () => Cards;
  } = {},
) {
  const { project, app } = factoryWithProducts();
  const git = (...args: string[]) =>
    execFileSync(GIT, args, { cwd: project, encoding: "utf8" }).trim();
  const flag = join(mkdtempSync(join(tmpdir(), "alone-")), "ran");
  const alone = `node -e "require('fs').appendFileSync(process.argv[1], 'x'); process.exit(${options.alone === false ? "1" : "0"})" "${flag}" {file}`;
  writeFileSync(
    join(app, "product.json"),
    JSON.stringify({
      id: "app",
      name: "app",
      kind: "web",
      about: "The app.",
      commands: { verify: "npm run verify", testFile: alone },
    }),
  );
  mkdirSync(join(app, "test"));
  writeFileSync(join(app, FAILS), "// slow\n");
  git("init", "-q", "-b", "main");
  git("config", "user.email", "factory@example.com");
  git("config", "user.name", "Factory");
  git("add", "-A");
  git("commit", "-qm", "The products");
  const remote = mkdtempSync(join(tmpdir(), "remote-"));
  execFileSync(GIT, ["init", "-q", "--bare", remote]);
  if (options.remote !== false) {
    git("remote", "add", "origin", remote);
    git("push", "-q", "origin", "main");
  }
  git("switch", "-qc", "change");
  writeFileSync(join(app, options.changes ?? "page.ts"), "export {};\n");
  git("add", "-A");
  git("commit", "-qm", "A change");
  const sha = git("rev-parse", "HEAD");
  const lines: string[] = [];
  const code = await verifyPushed(
    project,
    `refs/heads/change ${sha} refs/heads/change ${"0".repeat(40)}\n`,
    [kit],
    (line) => lines.push(line),
    {
      shell: () =>
        Promise.resolve({ ok: false, output: options.output ?? SAID }),
      ...(options.cards ? { cards: options.cards } : {}),
    },
  );
  return { code, said: lines.join("\n") };
}

function board() {
  const made: { title: string; text: string; stage: string }[] = [];
  const cards = {
    list: () => Promise.resolve([]),
    create: (title: string, text: string, stage: string) => {
      made.push({ title, text, stage });
      return Promise.resolve(1);
    },
  } as unknown as Cards;
  return { made, cards: () => cards };
}

test("a push goes on when the failed test's file passes alone, and the test gets its card", async () => {
  const { made, cards } = board();
  const { code, said } = await push({ cards });
  assert.equal(code, 0, said);
  assert.match(said, /running it again alone/);
  assert.match(said, /passed alone, so the push goes on: answers in time/);
  assert.equal(made.length, 1);
  assert.equal(made[0]?.stage, "backlog");
  assert.match(made[0].title, /^Unreliable test: answers in time \(app\/test/);
  assert.match(made[0].text, /ran for a push/);
});

test("it stays stopped when the file fails again, when the branch changed it, or when something else failed", async () => {
  const stopped = [
    { alone: false },
    { changes: FAILS },
    { output: `${SAID}\nsrc/a.ts(1,1): error TS2304: Cannot find name 'x'.` },
    // What the branch changes cannot be told.
    { remote: false },
  ];
  for (const options of stopped) {
    const { made, cards } = board();
    const { code, said } = await push({ ...options, cards });
    assert.equal(code, 1, JSON.stringify(options));
    assert.match(said, /These checks failed:\n {2}✗ app: npm run verify/);
    assert.equal(made.length, 0);
  }
});

test("a push goes on without a board to file the card on", async () => {
  const { code, said } = await push({
    cards: () => {
      throw new Error("No board is connected yet.");
    },
  });
  assert.equal(code, 0, said);
  assert.match(said, /Its card could not be filed: No board is connected yet/);
});
