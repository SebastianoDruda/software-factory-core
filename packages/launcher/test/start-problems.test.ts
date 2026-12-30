import assert from "node:assert/strict";
import { chmodSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { type TestContext, test } from "node:test";

import type { Part } from "@software-factory/core";

import { Launcher } from "../src/index.ts";
import { FAKE, part } from "./fixtures/parts.ts";
import { freePort, until } from "./fixtures/waiting.ts";

// What a start that does not work says (#620): the program's own last lines,
// whether its port ever opened, and who holds a port it needs.
//
// A time limit is not raced against a program's start: the clock the launcher
// reads stands still until the program has done its part, so a busy computer
// cannot use up the limit first.

// Starts the part, waits until its program has written `line`, then lets the
// part's time limit run out.
async function problemAfterTimeout(t: TestContext, one: Part, line: string) {
  const root = mkdtempSync(join(tmpdir(), "start-problems-"));
  const launcher = new Launcher({ root, parts: [one] });
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() });
  try {
    const started = launcher.start(one.id);
    await until(
      () => launcher.written(one.id)?.includes(line) ?? false,
      60_000,
    );
    t.mock.timers.tick((one.startSeconds ?? 0) * 1000 + 1);
    await started;
    return launcher.state().find((view) => view.id === one.id)?.problem;
  } finally {
    await launcher.stopAll();
    launcher.close();
  }
}

test("a start that times out keeps what the program wrote and says its port never opened", async (t) => {
  const port = await freePort();
  const problem = await problemAfterTimeout(
    t,
    part({
      id: "silent",
      run: ["node", FAKE, "hang"],
      port: { fixed: port },
      health: "/",
      startSeconds: 2,
    }),
    "still warming up",
  );
  assert.ok(problem);
  assert.equal(problem.title, "silent did not answer within 2 seconds");
  assert.match(problem.text, new RegExp(`${String(port)} never opened`));
  assert.ok(problem.details.includes("still warming up"));
});

test("a start that times out with its port open says so, with the product's help", async (t) => {
  const port = await freePort();
  const problem = await problemAfterTimeout(
    t,
    part({
      id: "mute",
      run: ["node", FAKE, "listen", String(port)],
      port: { fixed: port },
      health: "/health",
      startSeconds: 2,
      help: { title: "Mute did not start", text: "Check its database." },
    }),
    "asked for /health",
  );
  assert.ok(problem);
  assert.match(
    problem.text,
    new RegExp(`${String(port)} opened, but /health never answered`),
  );
  assert.match(problem.text, /Check its database\./);
});

// Holds a part's extra port with a program from another folder, then starts
// the part and expects to be told so. `before` runs once the port is held.
async function extraPortHeldElsewhere(before: () => void = () => {}) {
  const [port, extra] = [await freePort(), await freePort()];
  const other = mkdtempSync(join(tmpdir(), "start-problems-other-"));
  const holder = new Launcher({
    root: other,
    parts: [
      part({
        id: "holder",
        run: ["node", FAKE, "serve", String(extra)],
        port: { fixed: extra },
        health: "/",
      }),
    ],
  });
  const root = mkdtempSync(join(tmpdir(), "start-problems-"));
  mkdirSync(join(root, "app"));
  try {
    await holder.start("holder");
    before();
    const launcher = new Launcher({
      root,
      parts: [
        part({
          id: "api",
          folder: "app",
          run: ["node", FAKE, "serve", String(port)],
          port: { fixed: port },
          extraPorts: { METRICS_PORT: extra },
        }),
      ],
    });
    await launcher.start("api");
    const problem = launcher.state().find((view) => view.id === "api")?.problem;
    launcher.close();
    assert.equal(
      problem?.title,
      `Address ${String(extra)} is used by a program from another folder`,
    );
    assert.match(problem.text, /runs in .*start-problems-other-/);
  } finally {
    await holder.stopAll();
    holder.close();
  }
}

test("an extra port held from another folder names the port and the folder", async () => {
  await extraPortHeldElsewhere();
});

// A very busy computer: lsof does not get round to answering in time. Linux
// is asked without it.
test(
  "the folder holding a port is named even when lsof never answers",
  { skip: process.platform !== "linux" },
  async (t) => {
    const bin = mkdtempSync(join(tmpdir(), "start-problems-lsof-"));
    writeFileSync(join(bin, "lsof"), "#!/bin/sh\nexec sleep 30\n");
    chmodSync(join(bin, "lsof"), 0o755);
    const path = process.env.PATH;
    t.after(() => {
      process.env.PATH = path;
    });
    await extraPortHeldElsewhere(() => {
      process.env.PATH = `${bin}${delimiter}${String(path)}`;
    });
  },
);
