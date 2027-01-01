import assert from "node:assert/strict";
import { chmodSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { Socket } from "node:net";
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

// Holds one of a part's ports (its extra one, or its own) with a program from
// another folder, then starts the part and expects to be told so. `before`
// runs once the port is held, with its number.
async function portHeldElsewhere(
  which: "own" | "extra",
  before: (held: number) => void = () => {},
) {
  const [port, extra] = [await freePort(), await freePort()];
  const held = which === "own" ? port : extra;
  const other = mkdtempSync(join(tmpdir(), "start-problems-other-"));
  const holder = new Launcher({
    root: other,
    parts: [
      part({
        id: "holder",
        run: ["node", FAKE, "serve", String(held)],
        port: { fixed: held },
        health: "/",
      }),
    ],
  });
  const root = mkdtempSync(join(tmpdir(), "start-problems-"));
  mkdirSync(join(root, "app"));
  try {
    await holder.start("holder");
    before(held);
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
      `Address ${String(held)} is used by a program from another folder`,
    );
    assert.match(problem.text, /runs in .*start-problems-other-/);
  } finally {
    await holder.stopAll();
    holder.close();
  }
}

test("an extra port held from another folder names the port and the folder", async () => {
  await portHeldElsewhere("extra");
});

// A busy computer: the process stands still, longer than a knock waits, just
// after it knocks on the port. The answer is there when it wakes.
for (const which of ["extra", "own"] as const)
  test(`a held ${which} port is seen although the launcher stood still while it knocked`, async (t) => {
    let stood = 0;
    await portHeldElsewhere(which, (held) => {
      knocks(t, held, (socket, knock) => {
        knock();
        process.nextTick(() => {
          stood += 1;
          const end = Date.now() + 1500;
          while (Date.now() < end);
        });
      });
    });
    assert.ok(stood > 0, "it never stood still");
  });

type Connect = (this: Socket, ...args: unknown[]) => unknown;

// What every knock on this port does instead; `knock` really knocks.
function knocks(
  t: TestContext,
  port: number,
  instead: (socket: Socket, knock: () => void) => void,
): void {
  const real = Reflect.get(Socket.prototype, "connect") as Connect;
  t.mock.method(
    Socket.prototype,
    "connect",
    function (this: Socket, ...args: unknown[]) {
      const knock = () => void Reflect.apply(real, this, args);
      // net.connect hands its own list of arguments on as one.
      const first = [args[0]].flat()[0] as { port?: unknown } | undefined;
      if (Number(first?.port) === port) instead(this, knock);
      else knock();
      return this;
    },
  );
}

// A part with a free port of its own, started: its light and problem.
async function started(t: TestContext, one: (port: number) => Part) {
  const root = mkdtempSync(join(tmpdir(), "start-problems-"));
  const port = await freePort();
  const launcher = new Launcher({ root, parts: [one(port)] });
  t.after(async () => {
    await launcher.stopAll();
    launcher.close();
  });
  return { launcher, port };
}

const served = (port: number) =>
  part({
    id: "api",
    run: ["node", FAKE, "serve", String(port)],
    port: { fixed: port },
    health: "/",
  });

test("a port that never gives an answer stops the start, which says it could not tell", async (t) => {
  const { launcher, port } = await started(t, served);
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() });
  // Each knock is left without any answer, and uses up most of the ten
  // seconds a start keeps knocking.
  knocks(t, port, () => {
    t.mock.timers.tick(4000);
  });
  await launcher.start("api");
  const [view] = launcher.state();
  assert.equal(
    view?.problem?.title,
    `Could not tell whether address ${String(port)} is free`,
  );
  assert.match(view.problem.details.join(), /127\.0\.0\.1 gave no answer/);
  assert.equal(launcher.written("api")?.length ?? 0, 0);
});

test("a free port starts the part also without the newer kind of address", async (t) => {
  const { launcher, port } = await started(t, served);
  const real = Reflect.get(Socket.prototype, "connect") as Connect;
  t.mock.method(
    Socket.prototype,
    "connect",
    function (this: Socket, ...args: unknown[]) {
      const first = [args[0]].flat()[0] as { host?: unknown; port?: unknown };
      if (Number(first.port) === port && first.host === "::1") {
        process.nextTick(() => {
          this.destroy(
            Object.assign(new Error("no IPv6"), { code: "EADDRNOTAVAIL" }),
          );
        });
        return this;
      }
      return Reflect.apply(real, this, args);
    },
  );
  await launcher.start("api");
  assert.equal(launcher.state()[0]?.light, "running");
});

// A part with a port and no health address, its port answered by the knock alone.
test("a slow answer leaves a running part's light as it is", async (t) => {
  const port = await freePort();
  const launcher = new Launcher({
    root: mkdtempSync(join(tmpdir(), "start-problems-")),
    parts: [part({ id: "db", run: ["node", FAKE], port: { fixed: port } })],
    everyMs: 20,
  });
  t.after(() => {
    launcher.close();
  });
  let answer = "accepted";
  let asked = 0;
  knocks(t, port, (socket, knock) => {
    asked += 1;
    if (answer === "accepted") process.nextTick(() => socket.emit("connect"));
    else if (answer === "refused") knock();
    // Else: never an answer.
  });
  const light = () => launcher.state()[0]?.light;
  await until(() => light() === "running", 30_000);
  answer = "none";
  const before = asked;
  // Two more looks begun: the one before them has ended without an answer.
  await until(() => asked >= before + 4, 30_000);
  assert.equal(light(), "running");
  answer = "refused";
  await until(() => light() === "stopped", 30_000);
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
    await portHeldElsewhere("extra", () => {
      process.env.PATH = `${bin}${delimiter}${String(path)}`;
    });
  },
);

// The regular look waits for its answer. A start asked for meanwhile says
// what the part does, not the look that began before it.
test("a part started while the regular look was waiting stays running", async (t) => {
  const port = await freePort();
  const launcher = new Launcher({
    root: mkdtempSync(join(tmpdir(), "start-problems-")),
    parts: [
      part({
        id: "api",
        run: ["node", FAKE, "serve", String(port)],
        port: { fixed: port },
      }),
    ],
    everyMs: 20,
  });
  t.after(async () => {
    await launcher.stopAll();
    launcher.close();
  });
  // The look's own knock is held; the ones after it go through.
  let held: Socket | undefined;
  knocks(t, port, (socket, knock) => {
    if (held) {
      knock();
      return;
    }
    held = socket;
    // It waits for as long as the test says, not for the knock's own limit.
    socket.setTimeout = () => socket;
  });
  await until(() => held !== undefined, 30_000);
  await launcher.start("api");
  assert.equal(launcher.state()[0]?.light, "running");
  // Now the look hears that nothing was there when it asked.
  held?.destroy(Object.assign(new Error("refused"), { code: "ECONNREFUSED" }));
  await new Promise((done) => setTimeout(done, 100));
  assert.equal(launcher.state()[0]?.light, "running");
});
