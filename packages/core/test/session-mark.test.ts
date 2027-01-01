import assert from "node:assert/strict";
import { type ChildProcess, spawn } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { connect } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

import {
  clearDeadSessions,
  takeDeadLeftovers,
  takeSessionLeftovers,
  sessionsSwept,
  stopSessionsIn,
  WarmClaude,
} from "../src/index.ts";
import { CodexAppServer } from "../src/agents/codex-app-server.ts";
import { agentSession } from "../src/agents/session-mark.ts";
import { programsInPs } from "../src/agents/session-programs.ts";

// What an agent started is stopped when its session ends, also a server in
// a process group of its own whose parent is gone (issue #1232). A stand-in
// agent leaves such a server behind.

const skip = process.platform === "win32";
const folder = mkdtempSync(join(tmpdir(), "session-mark-"));
const started: number[] = [];
after(() => {
  for (const pid of started) if (alive(pid)) process.kill(pid, "SIGKILL");
  rmSync(folder, { recursive: true, force: true });
});

const alive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

async function until(done: () => boolean | Promise<boolean>): Promise<void> {
  const end = Date.now() + 60_000;
  while (!(await done()) && Date.now() < end)
    await new Promise((resolve) => setTimeout(resolve, 50));
  assert.ok(await done(), "Timed out waiting: did not happen in time");
}

const free = (port: number) =>
  new Promise<boolean>((resolve) => {
    const socket = connect({ host: "127.0.0.1", port });
    socket.once("connect", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => {
      resolve(true);
    });
  });

// A server that says where it listens in a file.
const server = join(folder, "server.cjs");
writeFileSync(
  server,
  `const server = require("node:net").createServer();
  server.listen(0, "127.0.0.1", () => require("node:fs").writeFileSync(
    process.argv[2], server.address().port + " " + process.pid));`,
);

const node = JSON.stringify(process.execPath);
// Starts the server as an agent's shell does with `&`: in a group of its
// own, and the shell is gone at once.
const leave = `
  const file = process.argv[1];
  require("node:child_process").spawn("/bin/sh", ["-c",
    ${JSON.stringify(node)} + " " + ${JSON.stringify(JSON.stringify(server))} + " " + JSON.stringify(file) + " >/dev/null 2>&1 &"],
    { detached: true, stdio: "ignore" });`;

// The stand-in for Claude Code: each message names the file its server
// writes into, and is answered once the server listens.
const agent = join(folder, "agent");
writeFileSync(
  agent,
  `#!${process.execPath}
  const { spawn } = require("node:child_process");
  const { existsSync } = require("node:fs");
  require("node:readline").createInterface({ input: process.stdin }).on("line", (line) => {
    const file = JSON.parse(line).message.content;
    spawn(process.execPath, ["-e", ${JSON.stringify(leave)}, file], { stdio: "ignore" });
    const wait = setInterval(() => {
      if (!existsSync(file)) return;
      clearInterval(wait);
      console.log(JSON.stringify({ type: "result", subtype: "success", result: "Left it." }));
    }, 20);
  });`,
);
chmodSync(agent, 0o755);

function written(file: string) {
  const [port = 0, pid = 0] = readFileSync(file, "utf8").split(" ").map(Number);
  started.push(pid);
  return { port, pid };
}

async function turn(warm: WarmClaude, id: string, once = false) {
  const file = join(folder, `${id}.port`);
  const result = await warm.run({
    cwd: folder,
    prompt: file,
    readOnly: false,
    onActivity: () => {},
    session: { id, resume: false },
    once,
  });
  assert.equal(result.ok, true, JSON.stringify(result));
  return written(file);
}

// A program of the same folder that no agent started.
function bystander(): ChildProcess {
  const one = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], {
    cwd: folder,
    stdio: "ignore",
  });
  started.push(one.pid ?? 0);
  return one;
}

test(
  "a session that closes takes the server it left, and only that",
  { skip },
  async () => {
    const warm = new WarmClaude(agent);
    const other = await turn(warm, "stays-open");
    const mine = bystander();
    // A one-off run: by the time it answers, what it left is stopped.
    const left = await turn(warm, "one-off", true);
    assert.equal(alive(left.pid), false);
    assert.equal(await free(left.port), true);
    assert.equal(alive(mine.pid ?? 0), true);
    assert.equal(await free(other.port), false);

    // Kobble stopping closes the rest.
    warm.stop("Kobble stops");
    await sessionsSwept();
    assert.equal(alive(other.pid), false);
    assert.equal(await free(other.port), true);
    assert.equal(alive(mine.pid ?? 0), true);
    mine.kill("SIGKILL");
  },
);

test(
  "what a Kobble that ended without stopping left is stopped at the next start",
  { skip },
  async () => {
    const file = join(folder, "crashed.port");
    const source = join(import.meta.dirname, "..", "src", "index.ts");
    // A Kobble of its own, with a session open, killed outright.
    const kobble = spawn(
      process.execPath,
      [
        "--experimental-strip-types",
        "--input-type=module",
        "-e",
        `import { WarmClaude } from ${JSON.stringify(source)};
       await new WarmClaude(${JSON.stringify(agent)}).run({
         cwd: ${JSON.stringify(folder)}, prompt: ${JSON.stringify(file)},
         readOnly: false, onActivity: () => {},
         session: { id: "crashed", resume: false } });`,
      ],
      { stdio: "ignore" },
    );
    started.push(kobble.pid ?? 0);
    await until(() => existsSync(file) && readFileSync(file, "utf8") !== "");
    const left = written(file);
    // What the sessions of the tests before left in this folder.
    takeSessionLeftovers(folder);
    // While that Kobble runs, its session's server is left alone.
    await clearDeadSessions();
    assert.equal(alive(left.pid), true);
    const gone = new Promise((resolve) => kobble.once("exit", resolve));
    kobble.kill("SIGKILL");
    await gone;
    await clearDeadSessions();
    await until(() => !alive(left.pid));
    assert.equal(await free(left.port), true);
    // Kept for the card's history, apart from what a step of this run left.
    assert.deepEqual(takeSessionLeftovers(folder), []);
    assert.ok(takeDeadLeftovers(folder).length > 0);
  },
);

test(
  "Codex's app-server takes what it started with it when closed",
  { skip },
  async () => {
    const file = join(folder, "codex.port");
    const codex = join(folder, "codex");
    writeFileSync(
      codex,
      `#!${process.execPath}
    require("node:child_process").spawn(process.execPath,
      ["-e", ${JSON.stringify(leave)}, ${JSON.stringify(file)}], { stdio: "ignore" });
    require("node:readline").createInterface({ input: process.stdin }).on("line", (line) => {
      const { id } = JSON.parse(line);
      if (id) console.log(JSON.stringify({ id, result: {} }));
    });`,
    );
    chmodSync(codex, 0o755);
    const app = await CodexAppServer.start(codex);
    await until(() => existsSync(file) && readFileSync(file, "utf8") !== "");
    const left = written(file);
    app.close();
    await app.swept();
    assert.equal(alive(left.pid), false);
  },
);

test("a session started inside another keeps both marks", () => {
  const env = agentSession({ KOBBLE_AGENT_SESSION: "outer" }).env;
  assert.match(env.KOBBLE_AGENT_SESSION ?? "", /^outer,[\w.-]+$/);
});

// macOS has no /proc: the marks are read from what `ps -E` says.
test("the programs are read from ps, with the marks in their settings", () => {
  const found = programsInPs(
    [
      "  501     1   501 /usr/bin/python3 -m http.server HOME=/Users/a KOBBLE_AGENT_SESSION=0.7.0.a,0.9.0.b PATH=/bin",
      "  502     1   502 /bin/zsh HOME=/Users/a",
    ].join("\n"),
  );
  assert.deepEqual(found, [
    {
      pid: 501,
      parent: 1,
      group: 501,
      name: "python3",
      marks: ["0.7.0.a", "0.9.0.b"],
    },
    { pid: 502, parent: 1, group: 502, name: "zsh", marks: [] },
  ]);
});

test(
  "a session still at work in a folder is ended when asked, and named",
  { skip },
  async () => {
    const at = mkdtempSync(join(folder, "copy "));
    const session = agentSession(process.env, at);
    const agent = spawn(
      process.execPath,
      ["-e", "setInterval(() => {}, 1000)"],
      { env: session.env, stdio: "ignore" },
    );
    started.push(agent.pid ?? 0);
    session.follow(agent, at);
    // Only once it runs can its settings be read.
    let named: string[] = [];
    const end = Date.now() + 60_000;
    while (named.length === 0 && Date.now() < end)
      named = await stopSessionsIn(at);
    assert.equal(named.length, 1);
    await until(() => !alive(agent.pid ?? 0));
    assert.deepEqual(await stopSessionsIn(at), []);
  },
);
