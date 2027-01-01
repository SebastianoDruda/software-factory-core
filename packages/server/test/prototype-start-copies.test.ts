import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { test } from "node:test";

import { until } from "./waiting.ts";

// Kobble's own prototype start (scripts/kobble-prototype.mjs) is run from the
// project's folder, in a prototype's copy of any age: a version cut on an
// older main keeps that main's code until it is brought up to date. So the
// demo's environment is made by the copy's own script when it has one, and
// the older way (its examples/acme copied) when it has not. The copy here is
// made of stand-ins: a server and Vite that only answer.

const START = join(
  import.meta.dirname,
  "..",
  "..",
  "..",
  "scripts",
  "kobble-prototype.mjs",
);

const SERVES = `
import { writeFileSync } from "node:fs";
import { createServer } from "node:http";
const at = process.argv.indexOf("--port");
const port = Number(process.argv[at + 1]);
writeFileSync(process.argv[2] + "/told", JSON.stringify(process.env));
createServer((_, answer) => answer.end("ok")).listen(port, "127.0.0.1");
`;

function file(path: string, text: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

// A copy that answers when started, with Acme's demo as a plain folder.
function copyOfCore(): string {
  const copy = join(mkdtempSync(join(tmpdir(), "start-copy-")), "a");
  file(join(copy, "package-lock.json"), "{}");
  file(join(copy, "node_modules", ".prototype-lock.json"), "{}");
  file(join(copy, "examples", "acme", "factory", "factory.json"), "{}\n");
  file(
    join(copy, "examples", "acme", "factory", "kobble", "signals", "S-1"),
    "",
  );
  file(join(copy, "packages", "server", "bin", "software-factory.ts"), SERVES);
  file(
    join(copy, "packages", "dashboard", "vite.config.ts"),
    "export default {};",
  );
  const vite = join(copy, "node_modules", ".bin", "vite");
  file(
    vite,
    `#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
const config = readFileSync(process.argv[process.argv.indexOf("--config") + 1], "utf8");
const port = Number(/port: (\\d+)/.exec(config)[1]);
createServer((_, answer) => answer.end("ok")).listen(port, "127.0.0.1");
`,
  );
  chmodSync(vite, 0o755);
  return copy;
}

async function startedIn(
  copy: string,
  beforeStop: () => Promise<void> = () => Promise.resolve(),
): Promise<{ url: string; steps: string }> {
  const start = spawn(process.execPath, [START], {
    cwd: copy,
    env: {
      ...process.env,
      FACTORY_COPY: copy,
      FACTORY_PROJECT: copy,
      SOFTWARE_FACTORY_HOME: "the-owners",
      SOFTWARE_FACTORY_RESUME_PROJECTS: "{}",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let steps = "";
  start.stderr.on("data", (chunk: Buffer) => {
    steps += chunk.toString();
    process.stderr.write(chunk);
  });
  try {
    const url = await new Promise<string>((done, fail) => {
      let said = "";
      start.stdout.on("data", (chunk: Buffer) => {
        said += chunk.toString();
        const found = /FACTORY_URL=(\S+)/.exec(said);
        if (found?.[1]) done(found[1]);
      });
      start.on("exit", () => {
        fail(new Error(`It stopped before it said where it runs: ${said}`));
      });
    });
    await beforeStop();
    return { url, steps };
  } finally {
    start.kill("SIGTERM");
  }
}

test("a copy from before make-environment.ts existed starts on its own demo", async () => {
  const copy = copyOfCore();
  const { url } = await startedIn(copy);
  assert.match(url, /^http:\/\/127\.0\.0\.1:\d+\//);
  const demo = `${copy}-demo`;
  assert.ok(existsSync(join(demo, ".git")));
  assert.ok(existsSync(join(demo, "factory", "factory.json")));
  // Before launch: no signals yet.
  assert.ok(!existsSync(join(demo, "factory", "kobble", "signals")));
});

test("a copy with make-environment.ts has its environment made by it", async () => {
  const copy = copyOfCore();
  file(
    join(copy, "scripts", "make-environment.ts"),
    `import { mkdirSync, writeFileSync } from "node:fs";
mkdirSync(process.argv[2], { recursive: true });
writeFileSync(process.argv[2] + "/made-by", "make-environment");
`,
  );
  await startedIn(copy);
  assert.equal(
    readFileSync(join(`${copy}-demo`, "made-by"), "utf8"),
    "make-environment",
  );
  assert.ok(!existsSync(join(`${copy}-demo`, ".git")));
});

// What an earlier start left is moved aside, never deleted before the server
// starts: a file that cannot be deleted is in it, so a start that deleted
// first would fail. The copy is of the older kind, without old-demo.ts.
test("a second start moves what the first one left aside, and says its steps", async () => {
  const copy = copyOfCore();
  const home = `${copy}-home`;
  const demo = `${copy}-demo`;
  const copies = `${demo}-factory-copies`;
  file(join(home, "locked", "left"), "");
  file(join(demo, "locked", "left"), "");
  file(join(copies, "left"), "");
  chmodSync(join(home, "locked"), 0o500);
  chmodSync(join(demo, "locked"), 0o500);
  const aside = (folder: string) =>
    readdirSync(dirname(folder))
      .filter((one) => one.startsWith(`${basename(folder)}-old-`))
      .map((one) => join(dirname(folder), one));

  try {
    const { url, steps } = await startedIn(copy, () =>
      until(() => aside(copies).length === 0),
    );

    assert.match(url, /^http:\/\/127\.0\.0\.1:\d+\//);
    assert.match(steps, /Making the demo project\.[^]*Starting the server\./);
    assert.ok(!existsSync(copies));
    assert.ok(!existsSync(join(demo, "locked")));
    assert.ok(!existsSync(join(home, "locked")));
  } finally {
    for (const folder of [home, demo])
      for (const one of [folder, ...aside(folder)])
        if (existsSync(join(one, "locked")))
          chmodSync(join(one, "locked"), 0o700);
  }
});

test("the demo's Kobble has a home of its own and is told nothing of the running one", async () => {
  const copy = copyOfCore();
  await startedIn(copy);
  const told = JSON.parse(
    readFileSync(join(`${copy}-demo`, "told"), "utf8"),
  ) as Record<string, string>;
  assert.equal(told["SOFTWARE_FACTORY_HOME"], `${copy}-home`);
  assert.equal(told["SOFTWARE_FACTORY_RESUME_PROJECTS"], undefined);
  // It sends nothing to the real feedback board.
  assert.equal(told["KOBBLE_TRIAL"], "1");
});
