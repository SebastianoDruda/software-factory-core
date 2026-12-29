import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  programsIn,
  stopLeftovers,
} from "../src/extensions/factory/builder/leftovers.ts";
import { stepTemp } from "../src/extensions/factory/builder/step-temp.ts";
import { alive, until } from "./waiting.ts";

// What a turn left running in its copy is stopped by the factory; another
// copy's servers are never touched. The agent had only a kill by program
// name, which reaches every copy and was refused.

test("the programs inside a copy are found by their folder, not a neighbour's", () => {
  const programs = [
    { pid: 101, folder: "/copies/build" },
    { pid: 102, folder: "/copies/build/apps/web" },
    { pid: 103, folder: "/copies/build-2" },
    { pid: 104, folder: "/projects/shop" },
    { pid: 105, folder: "/copies/build" },
  ];
  assert.deepEqual(
    programsIn(programs, "/copies/build", new Set([105])),
    [101, 102],
  );
});

test("the demo factories a copy makes beside it are its own, another copy's are not", () => {
  const folders = [
    "build-demo",
    "build-demo-server/factory",
    "build-demo-server-factory-copies/card-1",
    "build-demo-home",
    "build-2",
    "build-2-demo-server",
    "build-demolition",
    "build-home",
  ];
  const programs = folders.map((folder, at) => ({
    pid: at + 1,
    folder: `/copies/${folder}`,
  }));
  assert.deepEqual(programsIn(programs, "/copies/build"), [1, 2, 3, 4]);
});

test(
  "a server left in the copy is stopped, one in another copy keeps running",
  { skip: process.platform === "win32" },
  async () => {
    const copies = realpathSync(mkdtempSync(join(tmpdir(), "copies-")));
    const mine = join(copies, "build");
    const other = join(copies, "build-2");
    mkdirSync(join(mine, "apps", "web"), { recursive: true });
    mkdirSync(other);
    const start = (cwd: string) =>
      spawn(process.execPath, ["-e", "setTimeout(() => {}, 60_000)"], {
        cwd,
        stdio: "ignore",
        detached: true,
      });
    const beside = join(copies, "build-demo-server");
    mkdirSync(beside);
    const left = start(join(mine, "apps", "web"));
    const demo = start(beside);
    const neighbour = start(other);
    try {
      assert.equal(await stopLeftovers(mine), 2);
      await until(() => !alive(left.pid ?? 0) && !alive(demo.pid ?? 0));
      assert.equal(alive(neighbour.pid ?? 0), true);
      // The copy is gone, its demo's server is not: found all the same.
      const orphan = start(beside);
      rmSync(mine, { recursive: true });
      assert.equal(await stopLeftovers(mine), 1);
      await until(() => !alive(orphan.pid ?? 0));
    } finally {
      left.kill("SIGKILL");
      demo.kill("SIGKILL");
      neighbour.kill("SIGKILL");
    }
  },
);

test(
  "what still runs in a step's temporary folder is stopped before it goes",
  { skip: process.platform === "win32" },
  async () => {
    const temp = await stepTemp(
      join(mkdtempSync(join(tmpdir(), "c-")), "card-7"),
    );
    const child = spawn(
      process.execPath,
      ["-e", "setTimeout(() => {}, 60_000)"],
      { cwd: temp.folder, stdio: "ignore", detached: true },
    );
    try {
      await temp.end();
      await until(() => !alive(child.pid ?? 0));
      assert.equal(existsSync(temp.folder), false);
    } finally {
      child.kill("SIGKILL");
    }
  },
);
