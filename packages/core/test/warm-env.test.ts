import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";
import { test } from "node:test";

import { WarmClaude } from "../src/index.ts";

// Claude Code is started with the settings a run gives (the working copy's
// place, for the builder's own test runs), and started again when they
// change.

function pretendClaude() {
  const envs: (Record<string, string> | undefined)[] = [];
  const start = (
    _executable: string,
    _args: string[],
    _cwd: string,
    env?: Record<string, string>,
  ) => {
    envs.push(env);
    const [stdin, stdout] = [new PassThrough(), new PassThrough()];
    const child = Object.assign(new EventEmitter(), {
      stdin,
      stdout,
      stderr: null,
      kill: () => child.emit("close", null),
    });
    stdin.on("data", () => {
      stdout.write(`${JSON.stringify({ type: "result", result: "Done." })}\n`);
    });
    return child;
  };
  return { envs, start };
}

const run = {
  cwd: "/work/build-2",
  prompt: "Build it.",
  readOnly: false,
  onActivity: () => {},
};

test("Claude Code gets the run's settings, and starts again when they change", async () => {
  const pretend = pretendClaude();
  const warm = new WarmClaude("claude", { start: pretend.start });
  const env = { FACTORY_COPY_NUMBER: "2", FACTORY_PORT: "20100" };
  await warm.run({ ...run, env, session: { id: "s", resume: false } });
  await warm.run({ ...run, env, session: { id: "s", resume: true } });
  assert.deepEqual(pretend.envs, [env]);
  const moved = { ...env, FACTORY_PORT: "20200" };
  await warm.run({ ...run, env: moved, session: { id: "s", resume: true } });
  assert.deepEqual(pretend.envs, [env, moved]);
  warm.stop("The test is done");
});

test("A run with a temporary folder of its own names it, in Claude Code's settings too", async () => {
  const pretend = pretendClaude();
  const args: string[][] = [];
  const warm = new WarmClaude("claude", {
    start: (executable, given, cwd, env) => {
      args.push(given);
      return pretend.start(executable, given, cwd, env);
    },
  });
  await warm.run({
    ...run,
    env: { FACTORY_PORT: "20100" },
    tempFolder: "/work/step",
    session: { id: "t", resume: false },
  });
  const named = { TMPDIR: "/work/step", TMP: "/work/step", TEMP: "/work/step" };
  assert.deepEqual(pretend.envs, [{ FACTORY_PORT: "20100", ...named }]);
  // The computer's own settings of Claude Code win over its environment,
  // never over --settings.
  const given = args[0] ?? [];
  const settings = given[given.indexOf("--settings") + 1];
  assert.deepEqual(
    (JSON.parse(settings ?? "{}") as { env?: unknown }).env,
    named,
  );
  warm.stop("The test is done");
});
