#!/usr/bin/env node
// The `claude` of a demo's Kobble (CLAUDE_PATH, pretend.ts): the computer's
// own, except while a failure is pretended (`npm run demo:case`). Then it
// ends the way a real run that failed like that ends, so Kobble does what it
// would do, and nothing of it is Kobble's own pretend. Only a run (-p) fails:
// what else asks, such as whether `claude` is there, gets the real answer.
//
// While GitHub's limit is to run out as a step ends (`github-limit-after-*`),
// it is a stand-in for the build line's agent: it ends the step at once with
// the step's own `note` and `done` tools, so no AI is asked.

import { spawn } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";

const argOf = (name) => {
  const at = process.argv.indexOf(name);
  return at === -1 ? undefined : process.argv[at + 1];
};

const file = process.env.KOBBLE_PRETEND;
if (file && existsSync(file) && process.argv.includes("-p")) {
  process.stderr.write(`${readFileSync(file, "utf8").trim()}\n`);
  process.exit(1);
}

const step = await standsInFor();
if (step) standIn(step);
else runReal();

function runReal() {
  const real = spawn(
    process.env.KOBBLE_REAL_CLAUDE ?? "claude",
    process.argv.slice(2),
    { stdio: "inherit" },
  );
  for (const signal of ["SIGINT", "SIGTERM"])
    process.on(signal, () => real.kill(signal));
  real.on("error", (error) => {
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  });
  real.on("exit", (code) => process.exit(code ?? 1));
}

// The pretended limit of an "after" case, or null.
function limitAfter() {
  try {
    const limit = JSON.parse(
      readFileSync(process.env.KOBBLE_GITHUB_LIMIT_FILE ?? "", "utf8"),
    );
    return limit.after ? limit : null;
  } catch {
    return null;
  }
}

// One request to the step's own tools, over MCP as the real Claude Code asks.
async function factoryTools(method, params = {}) {
  const config = JSON.parse(argOf("--mcp-config") ?? "{}");
  const server = config.mcpServers?.factory;
  if (!server) return null;
  const answer = await fetch(server.url, {
    method: "POST",
    headers: {
      ...server.headers,
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  return (await answer.json()).result ?? null;
}

// Which step this session is, told by the words its `done` takes; null for
// any session the real Claude Code answers: no such case, a chat, a session
// without the step's `note` and `done`.
async function standsInFor() {
  if (!limitAfter() || argOf("--input-format") !== "stream-json") return null;
  const tools = (await factoryTools("tools/list"))?.tools ?? [];
  const done = tools.find((tool) => tool.name === "done");
  if (!done || !tools.some((tool) => tool.name === "note")) return null;
  const words = done.inputSchema?.properties?.word?.enum ?? [];
  if (words.includes("ready")) return "build";
  return words.includes("works") ? "try" : null;
}

const MADE_UP = "Made up by the demo's stand-in: no AI was asked.";

async function end(step) {
  const call = (name, args) =>
    factoryTools("tools/call", { name, arguments: args });
  if (step === "build") {
    // Something to hand over, in the made-up product the cases' code is in.
    mkdirSync(join(process.cwd(), "till"), { recursive: true });
    // Different each time: an earlier one may be merged already.
    writeFileSync(
      join(process.cwd(), "till", "stand-in.md"),
      `${MADE_UP} ${new Date().toISOString()}\n`,
    );
  }
  await call("note", {
    page:
      step === "build"
        ? `# Built by a stand-in\n\n${MADE_UP}`
        : `# Tried by a stand-in\n\n- [ ] ${MADE_UP} Nobody tried it.`,
  });
  await call("done", { word: step === "build" ? "ready" : "works" });
  runOut(step);
}

// The limit runs out once, as the chosen step ends: before Kobble notes the
// step as finished.
function runOut(step) {
  const limit = limitAfter();
  if (!limit || limit.after !== step || limit.until) return;
  const until = new Date(Date.now() + limit.forMs).toISOString();
  const into = process.env.KOBBLE_GITHUB_LIMIT_FILE;
  writeFileSync(`${into}-new`, JSON.stringify({ ...limit, until }));
  renameSync(`${into}-new`, into);
}

// Claude Code's side of a session that takes turns over standard input.
function standIn(step) {
  const session = argOf("--session-id") ?? argOf("--resume");
  const say = (event) =>
    process.stdout.write(
      `${JSON.stringify({ ...event, session_id: session })}\n`,
    );
  let turns = Promise.resolve();
  createInterface({ input: process.stdin }).on("line", () => {
    turns = turns.then(async () => {
      say({ type: "system", subtype: "init" });
      await end(step);
      say({
        type: "result",
        subtype: "success",
        is_error: false,
        result: MADE_UP,
      });
    });
    turns.catch((error) => {
      process.stderr.write(`${error.message}\n`);
      process.exit(1);
    });
  });
}
