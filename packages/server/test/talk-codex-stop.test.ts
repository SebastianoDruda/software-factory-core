// Stop, pressed before Codex confirmed that it began, ends the turn: no answer
// comes, and the question is read with the next message.

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { setTimeout as pause } from "node:timers/promises";

import { Codex } from "@software-factory/core";

import { Talk } from "../src/coach/talk.ts";

const skip = process.platform === "win32" ? "the program is a script" : false;
const folder = mkdtempSync(join(tmpdir(), "talk-codex-stop-"));
const home = process.env.SOFTWARE_FACTORY_HOME;
process.env.SOFTWARE_FACTORY_HOME = folder;
after(() => {
  if (home === undefined) delete process.env.SOFTWARE_FACTORY_HOME;
  else process.env.SOFTWARE_FACTORY_HOME = home;
  rmSync(folder, { recursive: true, force: true });
});

// How it takes the first question; every later one it answers.
type Way =
  // Confirms the start late.
  | "late"
  // Never confirms, and does not react to a stop.
  | "never"
  // Is slow to start.
  | "starting"
  // Gives the turn's number, refuses a stop until the turn has started.
  | "refuses";

// A stand-in Codex that keeps what it is asked.
function standIn(way: Way) {
  const file = join(folder, way);
  const log = `${file}.jsonl`;
  const answers = `${file}.answers`;
  writeFileSync(
    file,
    `#!${process.execPath}
const fs = require("node:fs");
const way = fs.existsSync(${JSON.stringify(answers)}) ? "answers" : ${JSON.stringify(way)};
const say = (message) => console.log(JSON.stringify(message));
const later = (ms, then) => setTimeout(then, ms).unref();
const given = process.argv.find((arg) => arg.startsWith("hooks.PreToolUse=")) ?? "";
const hooks = [...given.matchAll(/command = ("(?:\\\\.|[^"])*")/g)].map((one, at) => (
  { key: "ours" + at, command: JSON.parse(one[1]), source: "sessionFlags", currentHash: "yes" }));
const turn = { id: "turn" };
let started = false;
const completed = (status) => say({ method: "turn/completed", params: { turn: { ...turn, status } } });
const begin = () => {
  started = true;
  say({ method: "turn/started", params: { turn } });
};
const answer = () => {
  say({ method: "item/agentMessage/delta", params: { delta: "Here it is" } });
  completed("completed");
};
require("node:readline").createInterface({ input: process.stdin }).on("line", (line) => {
  const { id, method } = JSON.parse(line);
  fs.appendFileSync(${JSON.stringify(log)}, line + "\\n");
  if (method === "initialize") {
    if (way === "starting") return void later(300, () => say({ id, result: {} }));
    return say({ id, result: {} });
  }
  if (method === "hooks/list") return say({ id, result: { data: [{ hooks }] } });
  if (method === "thread/start" || method === "thread/resume")
    return say({ id, result: { thread: { id: "thread" } } });
  if (method === "turn/interrupt") {
    if (way === "never") return;
    if (way === "refuses" && !started) {
      say({ id, error: { message: "no turn to interrupt" } });
      return void later(200, () => {
        begin();
        later(1000, answer);
      });
    }
    say({ id, result: {} });
    return completed("interrupted");
  }
  if (method !== "turn/start") return;
  if (way === "never") return;
  if (way === "late")
    return void later(300, () => {
      say({ id, result: { turn } });
      later(1000, answer);
    });
  say({ id, result: { turn } });
  if (way === "refuses") return;
  begin();
  answer();
});`,
    { mode: 0o700 },
  );
  const asked = () =>
    (existsSync(log) ? readFileSync(log, "utf8").trim().split("\n") : []).map(
      (line) =>
        JSON.parse(line) as {
          method: string;
          params: { input?: { text: string }[] };
        },
    );
  return {
    codex: new Codex(file),
    methods: () => asked().map((one) => one.method),
    questions: () =>
      asked()
        .filter((one) => one.method === "turn/start")
        .map((one) => one.params.input?.[0]?.text ?? ""),
    // From now on it answers.
    recover: () => {
      writeFileSync(answers, "");
    },
  };
}

// `started`: a chat that was answered before, on Claude Code.
function talkOn(codex: Codex, started = false) {
  return new Talk({
    claude: codex,
    cwd: folder,
    who: "Sprocket",
    onChange: () => {},
    ...(started
      ? {
          kept: {
            conversation: randomUUID(),
            started: true,
            messages: [],
            map: { cards: [] } as never,
          },
        }
      : {}),
  });
}

const ask = (talk: Talk, words: string) =>
  talk.answer(talk.heard(words) ?? "", undefined, { readOnly: true });

async function until(done: () => boolean): Promise<void> {
  while (!done()) await pause(20);
}

const cases: { name: string; way: Way; sent: boolean; before?: boolean }[] = [
  { name: "before a late confirmation", way: "late", sent: true },
  { name: "while Codex never confirms", way: "never", sent: true },
  {
    name: "while Codex never confirms, after Claude Code",
    way: "never",
    sent: true,
    before: true,
  },
  { name: "while Codex is still starting", way: "starting", sent: false },
  // Answered before, so the chat goes on with the thread that began.
  {
    name: "that Codex refuses at first",
    way: "refuses",
    sent: true,
    before: true,
  },
];

for (const { name, way, sent, before } of cases)
  test(
    `one Stop ${name} ends the turn`,
    { skip, timeout: 20_000 },
    async () => {
      const agent = standIn(way);
      rmSync(join(folder, `${way}.answers`), { force: true });
      rmSync(join(folder, `${way}.jsonl`), { force: true });
      const talk = talkOn(agent.codex, before);
      const turn = ask(talk, "What is a persona?");
      if (sent) await until(() => agent.questions().length > 0);
      const pressed = Date.now();
      assert.equal(talk.stop(), true);
      await turn;
      assert.ok(Date.now() - pressed < 6_000);
      assert.equal(talk.problem, null);
      assert.deepEqual(
        talk.messages.map((m) => m.from),
        ["owner"],
      );
      assert.equal(agent.questions().length, sent ? 1 : 0);

      agent.recover();
      await ask(talk, "And a story?");
      assert.equal(talk.problem, null);
      assert.equal(talk.messages.at(-1)?.text, "Here it is");
      // A turn that began is Codex's already; any other is read again, on a
      // thread of its own.
      const again = agent.questions().at(-1) ?? "";
      assert.equal(again.includes("What is a persona?"), way !== "refuses");
      assert.equal(
        agent.methods().includes("thread/resume"),
        way === "refuses",
      );
    },
  );

test(
  "a Codex that never confirms ends at the time limit",
  { skip, timeout: 20_000 },
  async () => {
    const agent = standIn("never");
    rmSync(join(folder, "never.answers"), { force: true });
    const result = await agent.codex.run({
      cwd: folder,
      prompt: "Say hello",
      readOnly: true,
      timeLimitMs: 200,
      onActivity: () => undefined,
    });
    assert.equal(result.error, "Codex reached the time limit.");
  },
);
