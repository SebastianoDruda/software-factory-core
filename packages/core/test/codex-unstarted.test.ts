// A Codex that is not there, cannot be started or stops reading fails its
// conversation in words, and never ends the process that asked.

import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { promisify } from "node:util";

import type { ClaudeResult } from "../src/agents/events.ts";

const skip = process.platform === "win32" ? "the programs are scripts" : false;
const folder = mkdtempSync(join(tmpdir(), "codex-unstarted-"));
after(() => {
  rmSync(folder, { recursive: true, force: true });
});

function program(name: string, text: string, mode = 0o700): string {
  const file = join(folder, name);
  writeFileSync(file, text, { mode });
  return file;
}

// Answers a whole conversation; strictly started, only if `strict` says so.
const answering = (name: string, strict = "") =>
  program(
    name,
    `#!${process.execPath}
${strict}
const say = (message) => console.log(JSON.stringify(message));
// The hooks it was given, listed as its own session's.
const given = process.argv.find((arg) => arg.startsWith("hooks.PreToolUse=")) ?? "";
const hooks = [...given.matchAll(/command = ("(?:\\\\.|[^"])*")/g)].map((one, at) => (
  { key: "ours" + at, command: JSON.parse(one[1]), source: "sessionFlags", currentHash: "yes" }));
require("node:readline").createInterface({ input: process.stdin }).on("line", (line) => {
  const { id, method } = JSON.parse(line);
  const thread = method === "thread/start" ? { thread: { id: "one" } } : {};
  if (id) say({ id, result: method === "hooks/list" ? { data: [{ hooks }] } : thread });
  if (method === "turn/start")
    say({ method: "turn/completed", params: { turn: { status: "completed" } } });
});`,
  );

// Runs one conversation with each program, in a process of its own that
// catches nothing: it prints what they answered only if it is still running.
async function talks(
  ...all: { codex: string; cwd?: string }[]
): Promise<ClaudeResult[]> {
  const source = new URL("../src/agents/codex.ts", import.meta.url).href;
  const script = program(
    "talks.mjs",
    `import { Codex } from ${JSON.stringify(source)};
const answers = [];
for (const { codex, cwd } of ${JSON.stringify(all)})
  answers.push(await new Codex(codex).run({
    cwd: cwd ?? ${JSON.stringify(folder)},
    prompt: "Say hello",
    readOnly: true,
    onActivity: () => undefined,
  }));
process.stdout.write(JSON.stringify(answers));`,
  );
  const { stdout } = await promisify(execFile)(
    process.execPath,
    ["--experimental-strip-types", "--no-warnings", script],
    { env: { ...process.env, SOFTWARE_FACTORY_HOME: folder } },
  );
  return JSON.parse(stdout) as ClaudeResult[];
}

const errorOf = (answer: ClaudeResult | undefined) =>
  answer && !answer.ok ? (answer.error ?? "") : "";

test(
  "a Codex that cannot be started fails the conversation and says why",
  { skip },
  async () => {
    const gone = join(folder, "gone");
    const works = answering("codex-works");
    const [missing, forbidden, headless, homeless, next] = await talks(
      { codex: join(folder, "no-such-codex") },
      { codex: program("codex-forbidden", "", 0o600) },
      { codex: program("codex-headless", "#!/no/such/program\n") },
      { codex: works, cwd: gone },
      { codex: works },
    );
    assert.equal(
      errorOf(missing),
      "Codex is not on this computer. Install it, or set CODEX_PATH to where it is and restart Kobble.",
    );
    assert.equal(
      errorOf(forbidden),
      "Codex is there but could not be started (EACCES). Run `codex --version` in a terminal to see why.",
    );
    assert.match(errorOf(headless), /could not be started \(ENOENT\)/);
    assert.equal(errorOf(homeless), `The folder ${gone} is not there.`);
    assert.equal(next?.ok, true, errorOf(next));
  },
);

test(
  "a Codex that does not know a setting is still told to be updated",
  { skip },
  async () => {
    const old = answering(
      "codex-old",
      `if (process.argv.includes("--strict-config")) {
  console.error("unknown configuration field");
  process.exit(1);
}`,
    );
    const [answer] = await talks({ codex: old });
    assert.match(errorOf(answer), /update Codex.*unknown configuration field/);
  },
);

test(
  "a Codex that stops reading fails the conversation, not Kobble",
  { skip },
  async () => {
    // Answers the first message, then closes what it is written to.
    const deaf = program(
      "codex-deaf",
      `#!/bin/sh
read line
exec 0<&-
echo '{"id":1,"result":{}}'
exec sleep 60
`,
    );
    const [answer] = await talks({ codex: deaf });
    assert.equal(
      errorOf(answer),
      "Codex stopped reading what Kobble sends it (EPIPE).",
    );
  },
);
