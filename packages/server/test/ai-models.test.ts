// Settings' answer about Codex tells a Codex that does not run, or is not
// there, apart from one nobody is signed in to.

import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

import { Codex } from "@software-factory/core";

import { aiModelCatalog } from "../src/ai-models.ts";

const skip = process.platform === "win32" ? "the programs are scripts" : false;
const folder = mkdtempSync(join(tmpdir(), "ai-models-"));
// Claude's own sign-in is not what is looked at here: no real one is asked.
process.env.CLAUDE_PATH = join(folder, "no-claude");
after(() => {
  rmSync(folder, { recursive: true, force: true });
});

function program(name: string, text: string, mode = 0o700): string {
  const file = join(folder, name);
  writeFileSync(file, text);
  chmodSync(file, mode);
  return file;
}

// Answers the first message, then every other one with `answer`.
const answering = (name: string, answer: string) =>
  program(
    name,
    `#!${process.execPath}
require("node:readline").createInterface({ input: process.stdin }).on("line", (line) => {
  const { id, method } = JSON.parse(line);
  if (!id) return;
  console.log(JSON.stringify({ id, ...(method === "initialize" ? { result: {} } : ${answer}) }));
});`,
  );

async function codexIn(executable: string) {
  const { providers } = await aiModelCatalog(new Codex(executable));
  const codex = providers.find((one) => one.id === "codex");
  assert.ok(codex);
  return {
    signedIn: codex.signedIn,
    problem: "problem" in codex ? codex.problem : undefined,
  };
}

test(
  "a Codex that does not run or is not there is never one to sign in to",
  { skip },
  async () => {
    const broken = { signedIn: null, problem: "broken" };
    assert.deepEqual(
      await codexIn(program("ends", "#!/bin/sh\nexit 1\n")),
      broken,
    );
    assert.deepEqual(await codexIn(program("forbidden", "", 0o600)), broken);
    assert.deepEqual(await codexIn(join(folder, "no-such-codex")), {
      signedIn: null,
      problem: "missing",
    });
  },
);

test(
  "only Codex itself says nobody is signed in; its errors count as unknown",
  { skip },
  async () => {
    const signedOut = answering("signed-out", "{ result: { authMode: null } }");
    assert.deepEqual(await codexIn(signedOut), {
      signedIn: false,
      problem: undefined,
    });
    const failing = answering("failing", '{ error: { message: "no" } }');
    assert.deepEqual(await codexIn(failing), {
      signedIn: null,
      problem: undefined,
    });
  },
);
