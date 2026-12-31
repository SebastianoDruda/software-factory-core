import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { whyUnfinished } from "@software-factory/core";

import { shellWithin } from "../src/checks/shell.ts";
import { realShell } from "../src/verify-shells.ts";

// A lint that is stopped, or cannot start, finds nothing and says nothing:
// read as a fault in the code, it sent a card through a repair and a second
// check. Every way a check runs says what ended it.

const skip = process.platform === "win32";
const lint = fileURLToPath(
  new URL("../../../scripts/lint.mjs", import.meta.url),
);
const STOPPED = /was stopped from outside \(SIGKILL\), possibly because memory/;

// The lint script with this stand-in for ESLint, or with none to be found.
// A home of its own: it waits for no real lint on this computer.
function lintWith(body?: string) {
  const folder = mkdtempSync(join(tmpdir(), "lint-ended-"));
  if (body !== undefined) {
    const eslint = join(folder, "eslint");
    writeFileSync(eslint, `#!/bin/sh\n${body}\n`);
    chmodSync(eslint, 0o755);
  }
  const ran = spawnSync(
    process.execPath,
    [
      "--experimental-strip-types",
      "--disable-warning=ExperimentalWarning",
      lint,
    ],
    { env: { HOME: folder, PATH: folder }, encoding: "utf8" },
  );
  const said = ran.stdout.trim();
  return { code: ran.status, said, last: said.split("\n").at(-1) ?? "" };
}

test("a stopped linter's last line names the signal", { skip }, () => {
  const { code, last } = lintWith("kill -KILL $$");
  assert.equal(code, 1);
  assert.match(last, /^Lint did not finish: it /);
  assert.match(last, STOPPED);
});

test("a linter that cannot be started says why", { skip }, () => {
  const { code, last } = lintWith();
  assert.equal(code, 1);
  assert.match(last, /^Lint did not run: it could not be started \(.*ENOENT/);
});

test("findings stay as they are, with no extra line", { skip }, () => {
  const { code, said } = lintWith("echo 'a.ts 1:1 error'; exit 1");
  assert.equal(code, 1);
  assert.equal(said, "a.ts 1:1 error");
});

// As the card's quick check runs it: a linter stopped under `npm run`.
test("a check stopped through npm run says so", { skip }, async () => {
  const folder = mkdtempSync(join(tmpdir(), "check-ended-"));
  writeFileSync(
    join(folder, "package.json"),
    JSON.stringify({ scripts: { "lint:files": "kill -KILL $$" } }),
  );
  const ran = await shellWithin(60_000)(folder, "npm run lint:files");
  assert.equal(ran.ok, false);
  assert.match(ran.output.split("\n").at(-1) ?? "", STOPPED);
});

test("software-factory verify says it too", { skip }, (t) => {
  const written = t.mock.method(process.stdout, "write", () => true);
  const ok = realShell("kill -TERM $$", tmpdir());
  written.mock.restore();
  assert.equal(ok, false);
  assert.match(
    String(written.mock.calls.at(-1)?.arguments[0]),
    /was stopped from outside \(SIGTERM\)\. It says nothing about the code\./,
  );
});

test("only what did not end by itself gets a sentence", () => {
  for (const code of [0, 1, 2, 127, 200])
    assert.equal(whyUnfinished("Lint", { code }), null);
  // As a shell reports a stop; Node out of its own memory crashes.
  if (!skip) {
    assert.match(whyUnfinished("Lint", { code: 137 }) ?? "", STOPPED);
    assert.equal(
      whyUnfinished("Lint", { code: null, signal: "SIGABRT" }),
      "Lint did not finish: it crashed (SIGABRT).",
    );
  }
});
