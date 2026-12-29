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

const notRunning = (said: string) =>
  `Codex is there but does not run: it ended right after starting. Run \`codex --version\` in a terminal to see why, and install Codex again if it fails there too. ${said}`;

test(
  "a Codex that ends at once is told as not running, not as needing an update",
  { skip },
  async () => {
    const broken = program(
      "codex-broken",
      "#!/bin/sh\necho 'Cannot find module x' >&2\nexit 1\n",
    );
    const silent = program("codex-silent", "#!/bin/sh\nexit 3\n");
    const [printed, ...mute] = await talks(
      { codex: broken },
      { codex: silent },
      { codex: silent },
      { codex: silent },
    );
    assert.equal(errorOf(printed), notRunning("It said: Cannot find module x"));
    for (const answer of mute)
      assert.equal(errorOf(answer), notRunning("It ended with exit code 3."));
  },
);

const strictOnly = (
  end: string,
) => `if (process.argv.includes("--strict-config")) {
  ${end}
  process.exit(1);
}`;

test(
  "a Codex that runs again answers, without restarting Kobble",
  { skip },
  async () => {
    // Ends at once on its first two starts: the strict look and the other.
    const starts = join(folder, "starts");
    const repaired = answering(
      "codex-repaired",
      `const fs = require("node:fs");
fs.appendFileSync(${JSON.stringify(starts)}, ".");
if (fs.readFileSync(${JSON.stringify(starts)}, "utf8").length < 3) process.exit(1);`,
    );
    const [broken, next] = await talks(
      { codex: repaired },
      { codex: repaired },
    );
    assert.match(errorOf(broken), /does not run/);
    assert.equal(next?.ok, true, errorOf(next));
  },
);

test(
  "only a Codex that fails in the strict mode alone is told to update",
  { skip },
  async () => {
    // The second stands for one so old that it does not know the mode itself.
    const [setting, mode] = await talks(
      {
        codex: answering(
          "codex-old",
          strictOnly('console.error("unknown configuration field");'),
        ),
      },
      {
        codex: answering(
          "codex-older",
          strictOnly('console.error("unexpected argument --strict-config");'),
        ),
      },
    );
    assert.match(errorOf(setting), /update Codex.*unknown configuration field/);
    assert.match(errorOf(mode), /update Codex.*unexpected argument/);
  },
);

test(
  "an error Codex answers with is told in its own words",
  { skip },
  async () => {
    const always = program(
      "codex-full",
      `#!/bin/sh
read line
echo '{"id":1,"error":{"message":"no room left"}}'
`,
    );
    const [full] = await talks({ codex: always });
    assert.equal(errorOf(full), "no room left");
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
