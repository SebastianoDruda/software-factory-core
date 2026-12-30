// A chat whose Codex ends in the middle of an answer says that it stopped;
// ended by Stop, it shows no failure.

import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

import { Codex } from "@software-factory/core";

import { Talk } from "../src/coach/talk.ts";

const skip = process.platform === "win32" ? "the program is a script" : false;
const folder = mkdtempSync(join(tmpdir(), "talk-codex-ends-"));
after(() => {
  rmSync(folder, { recursive: true, force: true });
});

// Writes a few words; asked to end the answer, or at once, it just ends.
function codex(name: string, endsAtOnce: boolean): Codex {
  const file = join(folder, name);
  writeFileSync(
    file,
    `#!${process.execPath}
const say = (message) => console.log(JSON.stringify(message));
const given = process.argv.find((arg) => arg.startsWith("hooks.PreToolUse=")) ?? "";
const hooks = [...given.matchAll(/command = ("(?:\\\\.|[^"])*")/g)].map((one, at) => (
  { key: "ours" + at, command: JSON.parse(one[1]), source: "sessionFlags", currentHash: "yes" }));
require("node:readline").createInterface({ input: process.stdin }).on("line", (line) => {
  const { id, method } = JSON.parse(line);
  if (method === "turn/interrupt") process.exit(1);
  const started = { thread: { id: "one" }, turn: { id: "first" } };
  if (id) say({ id, result: method === "hooks/list" ? { data: [{ hooks }] } : started });
  if (method !== "turn/start") return;
  say({ method: "item/agentMessage/delta", params: { delta: "Once" } });
  if (${String(endsAtOnce)}) process.stderr.write("auth\\n", () => process.exit(1));
});`,
    { mode: 0o700 },
  );
  return new Codex(file);
}

test(
  "it says Codex stopped, not that it is not signed in",
  { skip, timeout: 15_000 },
  async () => {
    const talk = new Talk({
      claude: codex("broken", true),
      cwd: folder,
      who: "Sprocket",
      onChange: () => {},
    });
    await talk.answer("Tell me", undefined, { readOnly: true });
    assert.equal(
      talk.problem,
      "Sprocket stopped: Codex stopped in the middle of its answer (exit code 1). Try again.",
    );
  },
);

test(
  "a person's Stop shows no failure, also when Codex ends on it",
  { skip, timeout: 15_000 },
  async () => {
    let pressed = false;
    const talk: Talk = new Talk({
      claude: codex("stopped", false),
      cwd: folder,
      // The first words are in: the person presses Stop.
      onChange: () => {
        if (pressed || !talk.writing) return;
        pressed = true;
        setImmediate(() => talk.stop());
      },
    });
    await talk.answer("Tell me", undefined, { readOnly: true });
    assert.equal(pressed, true);
    assert.equal(talk.problem, null);
    assert.equal(talk.messages.at(-1)?.text, "Once");
  },
);
