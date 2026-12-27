import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";

// Ending or restarting Kobble cuts off every kobold at work, so only the
// files named here may do it. A new way goes through app/hub/restarts.ts,
// which waits for the kobolds first.

const SERVER = join(import.meta.dirname, "..");

// Ending this process, telling the supervisor, or calling what starts it
// again.
const ENDS = [
  /process\.(exit|abort|reallyExit|execve)\b\(/,
  /process\.kill\(\s*process\.p?pid/,
  /\bendForRestart\(/,
  /\brestartFactory\??\.?\(/,
  /options\.restart\??\.?\(/,
];

const ALLOWED = [
  // The command: ends when a person stops it, or could not start; asks for
  // the restart it is given.
  "bin/run-factory.ts",
  // One-off commands that end with their answer.
  "bin/command.ts",
  "src/supervisor.ts",
  // A pretend service in a process of its own.
  "src/prototypes/mocks/main.ts",
  // Words of a script written into a project.
  "src/project-files.ts",
  // Where the wait's answer becomes the restart: the hub, and a factory
  // alone.
  "src/app/hub/start.ts",
  "src/app/start.ts",
  // The one place that decides.
  "src/updates/restarts.ts",
];

const sources = (folder: string): string[] =>
  readdirSync(join(SERVER, folder), { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".ts"))
    .map((file) => relative(SERVER, join(SERVER, folder, file)));

test("only the named files end or restart Kobble", () => {
  const found = [...sources("src"), ...sources("bin")].filter((file) =>
    ENDS.some((way) => way.test(readFileSync(join(SERVER, file), "utf8"))),
  );
  assert.deepEqual(
    found.filter((file) => !ALLOWED.includes(file.replaceAll("\\", "/"))),
    [],
  );
});
