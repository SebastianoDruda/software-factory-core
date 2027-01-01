import assert from "node:assert/strict";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { Codex } from "../src/agents/codex.ts";
import { storedThread, storeThread } from "../src/agents/codex-threads.ts";

// A fake app-server: it lists the hooks it was given as its own session's, so
// they are trusted, and answers a turn. It keeps each request and its
// arguments.
function fakeCodex(folder: string, turn = "", account = "null"): string {
  const executable = join(folder, "codex-fake");
  writeFileSync(
    executable,
    `#!/usr/bin/env node
const fs = require("node:fs");
const given = process.argv.find((arg) => arg.startsWith("hooks.PreToolUse=")) ?? "";
const commands = [...given.matchAll(/command = ("(?:\\\\.|[^"])*")/g)].map((one) => JSON.parse(one[1]));
fs.writeFileSync(${JSON.stringify(join(folder, "args.json"))}, JSON.stringify(process.argv.slice(2)));
const say = (message) => process.stdout.write(JSON.stringify(message) + "\\n");
require("node:readline").createInterface({ input: process.stdin }).on("line", (line) => {
  const { id, method } = JSON.parse(line);
  if (!process.argv.includes("--strict-config"))
    fs.appendFileSync(${JSON.stringify(join(folder, "requests.jsonl"))}, line + "\\n");
  if (method === "initialize") say({ id, result: {} });
  if (method === "account/read") say({ id, result: { account: ${account}, userId: null, requiresOpenaiAuth: true, workspaceRouting: null } });
  if (method === "hooks/list") say({ id, result: { data: [{ hooks: commands.flatMap((command, at) => [
    { key: "theirs" + at, command, source: "project", currentHash: "no" },
    { key: "ours" + at, command, source: "sessionFlags", currentHash: "yes" },
  ]) }] } });
  if (method === "thread/start" || method === "thread/resume") say({ id, result: { thread: { id: "thread-one" } } });
  if (method === "turn/start") {
    say({ id, result: { turn: { id: "turn-one" } } });
    ${turn}
    say({ method: "turn/completed", params: { turn: { id: "turn-one", status: "completed" } } });
  }
});
`,
    { mode: 0o700 },
  );
  return executable;
}

type Asked = { method: string; params: Record<string, unknown> };

const askedOf = (folder: string): Asked[] =>
  readFileSync(join(folder, "requests.jsonl"), "utf8")
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line) as Asked);

test("Codex streams a reply, says what it does in words and keeps its thread", async () => {
  const home = mkdtempSync(join(tmpdir(), "codex-home-"));
  process.env.SOFTWARE_FACTORY_HOME = home;
  const items = [
    // What was sent to it: no sign that the model answers.
    { type: "userMessage" },
    { type: "agentMessage" },
    { type: "commandExecution", command: "/bin/bash -lc 'npm test'" },
    {
      type: "commandExecution",
      command: "cat a.md",
      commandActions: [{ type: "read", path: join(home, "a.md") }],
    },
  ];
  const executable = fakeCodex(
    home,
    `for (const item of ${JSON.stringify(items)}) say({ method: "item/started", params: { item } });
    say({ method: "item/agentMessage/delta", params: { delta: "Codex answer" } });
    say({ method: "hook/completed", params: { run: { status: "blocked", entries: [{ text: "Kobble refuses this command: gh auth status\\nNo." }] } } });`,
  );
  const chunks: string[] = [];
  const activities: string[] = [];
  let answers = 0;
  const result = await new Codex(executable).run({
    cwd: home,
    prompt: "Say hello",
    readOnly: true,
    session: { id: "factory-test-session", resume: false },
    onText: (text) => chunks.push(text),
    onActivity: (line) => activities.push(line),
    onAnswer: () => answers++,
  });
  assert.deepEqual(result, {
    ok: true,
    text: "Codex answer",
    session: "thread-one",
    refused: [{ tool: "Bash", path: "gh auth status" }],
  });
  assert.deepEqual(chunks, ["Codex answer"]);
  // Three items of the model's and one part of its reply.
  assert.equal(answers, 4);
  assert.deepEqual(activities, ["Running the tests", "Reading a.md"]);

  const edits = join(home, "edits");
  mkdirSync(edits);
  const fixtureHome = join(edits, ".factory-home");
  await new Codex(executable).run({
    cwd: home,
    prompt: "Say hello",
    readOnly: true,
    tools: [],
    editFolder: edits,
    env: { SOFTWARE_FACTORY_HOME: fixtureHome },
    session: { id: "fixture-test-session", resume: false },
    onActivity: () => undefined,
  });
  for (const root of [home, fixtureHome]) {
    const sessions = join(root, "general", "settings", "codex-sessions");
    assert.equal(readdirSync(sessions).length, 1);
  }
  await new Codex(executable).run({
    cwd: home,
    prompt: "Say hello",
    readOnly: false,
    codexFullAccess: true,
    mcp: {
      name: "finish",
      url: "http://127.0.0.1:1/mcp",
      headers: { Authorization: "Bearer one" },
    },
    onActivity: () => undefined,
  });
  // The name is bare: Codex takes quotes in a `--config` key as part of it,
  // and then offers none of the server's tools.
  const args = JSON.parse(
    readFileSync(join(home, "args.json"), "utf8"),
  ) as string[];
  assert.ok(
    args.includes(
      'mcp_servers.finish = { url = "http://127.0.0.1:1/mcp", http_headers = { "Authorization" = "Bearer one" }, enabled = true, tool_timeout_sec = 660, default_tools_approval_mode = "approve" }',
    ),
  );
  const messages = askedOf(home);
  const starts = messages.filter((one) => one.method === "thread/start");
  // Every run gets a profile of its own, never one of Codex's sandboxes.
  for (const one of [
    ...starts,
    ...messages.filter((message) => message.method === "turn/start"),
  ]) {
    assert.equal(one.params.permissions, "factory");
    assert.equal(one.params.sandbox, undefined);
    assert.equal(one.params.sandboxPolicy, undefined);
  }
});

test("Codex starts each message of an answer as a paragraph of its own", async () => {
  const home = mkdtempSync(join(tmpdir(), "codex-messages-"));
  process.env.SOFTWARE_FACTORY_HOME = home;
  const pieces = [
    ["one", "I'll look "],
    ["one", "at the card."],
    // A message with nothing in it leaves no gap of its own.
    ["empty", ""],
    ["two", "It is being "],
    ["two", "tested."],
  ];
  const executable = fakeCodex(
    home,
    `for (const [itemId, delta] of ${JSON.stringify(pieces)}) say({ method: "item/agentMessage/delta", params: { itemId, delta } });`,
  );
  const chunks: string[] = [];
  const result = await new Codex(executable).run({
    cwd: home,
    prompt: "How is the card?",
    readOnly: true,
    onText: (text) => chunks.push(text),
    onActivity: () => undefined,
  });
  assert.equal(result.text, "I'll look at the card.\n\nIt is being tested.");
  assert.equal(chunks.at(-1), result.text);
  // What was shown is only ever added to.
  assert.ok(chunks.every((now, at) => now.startsWith(chunks[at - 1] ?? "")));
});

test("Codex holds a picture back and refuses commands with the factory's own hooks, trusted for this session", async () => {
  const home = mkdtempSync(join(tmpdir(), "codex-hook-"));
  process.env.SOFTWARE_FACTORY_HOME = home;
  const result = await new Codex(fakeCodex(home)).run({
    cwd: home,
    prompt: "Look",
    readOnly: false,
    mcp: {
      name: "browser",
      url: "http://127.0.0.1:1/mcp",
      headers: {},
      pictureHold: "http://127.0.0.1:1/hold-picture",
    },
    onActivity: () => undefined,
  });
  assert.equal(result.ok, true);
  const started = askedOf(home).find((one) => one.method === "thread/start");
  const config = started?.params.config as Record<string, unknown>;
  assert.deepEqual(config["hooks.state"], {
    ours0: { trusted_hash: "yes" },
    ours1: { trusted_hash: "yes" },
  });
});

test("Codex reports a tool call that ended as failed, with the id of its step", async () => {
  const home = mkdtempSync(join(tmpdir(), "codex-refused-"));
  process.env.SOFTWARE_FACTORY_HOME = home;
  const call = { type: "mcpToolCall", server: "setup", tool: "card" };
  const refused = { content: [{ type: "text", text: "No such thing" }] };
  const items = [
    ["started", { ...call, id: "one", status: "inProgress" }],
    ["started", { ...call, id: "two", status: "inProgress" }],
    ["completed", { ...call, id: "one", status: "failed", result: refused }],
    ["completed", { ...call, id: "two", status: "completed" }],
  ];
  const executable = fakeCodex(
    home,
    `for (const [when, item] of ${JSON.stringify(items)}) say({ method: "item/" + when, params: { item } });`,
  );
  const activities: [string, string | undefined][] = [];
  await new Codex(executable).run({
    cwd: home,
    prompt: "Tidy the board",
    readOnly: true,
    onActivity: (line, id) => activities.push([line, id]),
  });
  assert.deepEqual(activities, [
    ["Using card (setup)", "one"],
    ["Using card (setup)", "two"],
    ["A tool failed: No such thing", "one"],
  ]);
});

test("a Codex that is not on the computer says that it could not be started", async () => {
  const result = await new Codex("/nowhere/codex").run({
    cwd: process.cwd(),
    prompt: "hi",
    readOnly: true,
    onActivity: () => {},
  });
  assert.equal(result.by, "codex");
  assert.match(result.error ?? "", /^Codex is not on this computer\./);
});

test("a conversation kept before its session got a home of its own is still found", () => {
  process.env.SOFTWARE_FACTORY_HOME = mkdtempSync(
    join(tmpdir(), "codex-kept-"),
  );
  const own = {
    SOFTWARE_FACTORY_HOME: mkdtempSync(join(tmpdir(), "codex-own-")),
  };
  storeThread("begun-before", "thread-before", undefined);
  assert.equal(storedThread("begun-before", own), "thread-before");
  storeThread("begun-before", "thread-after", own);
  assert.equal(storedThread("begun-before", own), "thread-after");
});

// The answer's shape as Codex sends it: who is signed in is its `account`.
test("Codex is signed in when it names an account, with or without an email", async () => {
  const cases = [
    {
      answers: { type: "chatgpt", email: "ada@example.com", planType: "plus" },
      status: { signedIn: true, account: "ada@example.com" },
    },
    {
      answers: { type: "apiKey" },
      status: { signedIn: true, account: null },
    },
    { answers: null, status: { signedIn: false, account: null } },
  ];
  for (const { answers, status } of cases) {
    const folder = mkdtempSync(join(tmpdir(), "codex-account-"));
    const executable = fakeCodex(folder, "", JSON.stringify(answers));
    assert.deepEqual(await new Codex(executable).status(), status);
  }
});
