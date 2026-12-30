// A Codex that ends while a conversation waits for its answer fails it at
// once, in fixed words; an answer it had finished stays.

import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

import { Codex } from "../src/agents/codex.ts";
import { closeLog, openLog } from "../src/log/log.ts";

const skip = process.platform === "win32" ? "the programs are scripts" : false;
const folder = mkdtempSync(join(tmpdir(), "codex-ends-"));
after(() => {
  rmSync(folder, { recursive: true, force: true });
});

// Confirms the start of an answer, writes a few words and then does `then`.
function codex(name: string, then: string): Codex {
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
  const thread = method === "thread/start" ? { thread: { id: "one" } } : {};
  if (id) say({ id, result: method === "hooks/list" ? { data: [{ hooks }] } : thread });
  if (method !== "turn/start") return;
  ${then}
});`,
    { mode: 0o700 },
  );
  return new Codex(file);
}

const words = (text: string) =>
  `say({ method: "item/agentMessage/delta", params: { delta: ${text} } });`;

// The words have left before it ends.
const ending = (code: number) =>
  `process.stdout.write("", () => process.exit(${String(code)}));`;

const ask = (agent: Codex, onText?: (text: string) => void) =>
  agent.run({
    cwd: folder,
    prompt: "Say hello",
    readOnly: true,
    onActivity: () => undefined,
    ...(onText ? { onText } : {}),
  });

const stopped = (how: string) =>
  `Codex stopped in the middle of its answer (${how}).`;

const limits = { skip, timeout: 15_000 };

test("ending with an error fails the answer at once", limits, async () => {
  openLog({ home: folder });
  const answer = await ask(
    codex(
      "broken",
      `${words('"Once"')}
  console.error("auth token refreshed");
  process.stderr.write("then it broke\\n", () => process.exit(1));`,
    ),
  );
  closeLog();
  assert.deepEqual(answer, {
    ok: false,
    text: "Once",
    error: stopped("exit code 1"),
    by: "codex",
    session: "one",
  });
  // What it printed is in the log alone.
  const day = new Date().toISOString().slice(0, 10);
  const log = readFileSync(join(folder, "logs", `${day}.jsonl`), "utf8");
  assert.match(log, /It printed: auth token refreshed \/ then it broke/);
});

test("ended from outside, the same", limits, async () => {
  const answer = await ask(
    codex("killed", words('"pid " + process.pid')),
    (text) => process.kill(Number(text.slice(4)), "SIGKILL"),
  );
  assert.equal(!answer.ok && answer.error, stopped("signal SIGKILL"));
});

test("ending right after confirming the start, the same", limits, async () => {
  const answer = await ask(codex("brief", ending(0)));
  assert.equal(!answer.ok && answer.error, stopped("exit code 0"));
});

test("ending while what it started holds its output", limits, async () => {
  const answer = await ask(
    codex(
      "parent",
      `require("node:child_process").spawn("sleep", ["30"], { stdio: ["ignore", "inherit", "inherit"] }).unref();
  ${ending(1)}`,
    ),
  );
  assert.equal(!answer.ok && answer.error, stopped("exit code 1"));
});

test("an answer it had finished counts as good", limits, async () => {
  const answer = await ask(
    codex(
      "done",
      `${words('"All said."')}
  say({ method: "turn/completed", params: { turn: { status: "completed" } } });
  ${ending(1)}`,
    ),
  );
  assert.deepEqual(answer, { ok: true, text: "All said.", session: "one" });
});
