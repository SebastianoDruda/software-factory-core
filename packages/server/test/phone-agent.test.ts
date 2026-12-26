import assert from "node:assert/strict";
import { test } from "node:test";

import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

import { agentPhone } from "../src/extensions/factory/phone/agent-phone.ts";
import type { Control } from "../src/extensions/factory/phone/control.ts";
import {
  type Device,
  PhoneProblem,
  Stopped,
} from "../src/extensions/factory/phone/device.ts";
import { Phones } from "../src/extensions/factory/phone/phones.ts";
import { takeTurn } from "../src/extensions/factory/phone/turn.ts";
import { computerWith, deviceOf, folderOf, soon } from "./phone-fixtures.ts";

// The agent's phone on a busy computer (#1089): calls answer in time, one
// start at a time, nothing stays on, and why it was not tried is known.

const app = { port: 1, ports: [1] };
const later = (ms: number) => new Promise((done) => setTimeout(done, ms));

// A start that takes until it is let go, and heeds being given up.
function slowStarts(closed: string[] = [], device: Partial<Device> = {}) {
  const starts: { done: () => void; fail: (error: Error) => void }[] = [];
  const start = (
    _platform: unknown,
    _app: unknown,
    _window: unknown,
    cancelled: () => boolean,
  ) =>
    new Promise<Device>((done, fail) => {
      const watch = setInterval(() => {
        if (cancelled())
          end(() => {
            fail(new Stopped());
          });
      }, 2);
      const end = (how: () => void) => {
        clearInterval(watch);
        how();
      };
      starts.push({
        done: () => {
          end(() => {
            done({ ...deviceOf(closed), ...device });
          });
        },
        fail: (error) => {
          end(() => {
            fail(error);
          });
        },
      });
    });
  return { starts, start };
}

const phonesOf = (
  start: ReturnType<typeof slowStarts>["start"],
  folder = folderOf(),
  memory = 64 * 1024 ** 3,
) =>
  new Phones({
    folder,
    computer: computerWith("linux"),
    memory: () => memory,
    pollMs: 2,
    start,
  });

const TIMING = { firstMs: 5, holdMs: 200, callMs: 1_000, idleMs: 60_000 };

const agentOn = (phones: Phones, timing = {}) =>
  agentPhone({
    phones,
    platform: "android",
    app,
    control: () =>
      Promise.resolve({
        call: () =>
          Promise.resolve({
            content: [{ type: "text" as const, text: "seen" }],
          }),
        close: () => Promise.resolve(),
      }),
    onActivity: () => {},
    timing: { ...TIMING, ...timing },
  });

const said = (result: CallToolResult) =>
  result.content.map((one) => ("text" in one ? one.text : "")).join(" ");

test("answers while the phone starts, and later calls join that start", async () => {
  const made = slowStarts();
  const phone = agentOn(phonesOf(made.start));
  assert.match(said(await phone.call("screen", {})), /is starting/);
  const second = phone.call("screen", {});
  await later(10);
  made.starts[0]?.done();
  assert.equal(said(await second), "seen");
  assert.equal(made.starts.length, 1);
  assert.equal(phone.why(), null);
  await phone.close();
});

test("says at once that the phone is in use, and takes it when free", async () => {
  const folder = folderOf();
  const other = await takeTurn({ folder, person: false, pollMs: 2 });
  const made = slowStarts();
  const phone = agentOn(phonesOf(made.start, folder));
  assert.match(said(await phone.call("screen", {})), /in use on this computer/);
  assert.equal(phone.why(), "busy");
  other?.release();
  await soon(() => made.starts.length === 1);
  made.starts[0]?.done();
  assert.equal(said(await phone.call("screen", {})), "seen");
  await phone.close();
});

test("a step that ends during a start stops it and gives the turn back", async () => {
  const folder = folderOf();
  const made = slowStarts();
  const phone = agentOn(phonesOf(made.start, folder));
  await phone.call("screen", {});
  assert.equal(phone.why(), "start");
  await phone.close();
  const next = await takeTurn({ folder, person: false, pollMs: 2 });
  assert.ok(next);
  next.release();
});

test("closes a phone that comes although it was given up", async () => {
  const closed: string[] = [];
  const folder = folderOf();
  let begun = () => {};
  const phones = new Phones({
    folder,
    computer: computerWith("linux"),
    pollMs: 2,
    start: () =>
      new Promise((done) => {
        begun = () => {
          done(deviceOf(closed));
        };
      }),
  });
  let over = false;
  const opening = phones.open({
    platform: "android",
    app,
    person: false,
    cancelled: () => over,
  });
  await later(10);
  over = true;
  begun();
  assert.equal(await opening, null);
  assert.deepEqual(closed, ["closed"]);
});

test("a person who comes during a start goes first; the agent waits again", async () => {
  const made = slowStarts();
  const phones = phonesOf(made.start);
  const agent = phones.open({ platform: "android", app, person: false });
  await soon(() => made.starts.length === 1);
  const person = phones.open({ platform: "android", app, person: true });
  await soon(() => made.starts.length === 2);
  made.starts[1]?.done();
  const theirs = await person;
  assert.ok(theirs);
  assert.ok(theirs.alive());
  await later(10);
  assert.equal(made.starts.length, 2);
  await theirs.close();
  await soon(() => made.starts.length === 3);
  made.starts[2]?.done();
  const mine = await agent;
  assert.ok(mine);
  await mine.close();
});

test("Kobble stopping gives up a start", async () => {
  const made = slowStarts();
  const phones = phonesOf(made.start);
  const agent = phones.open({ platform: "android", app, person: false });
  await soon(() => made.starts.length === 1);
  await phones.closeAll();
  const session = await agent;
  assert.equal(session, null);
});

for (const [why, mark] of [
  ["app-error", "crashed"],
  ["app-home", "app"],
  ["no-boot", "start"],
  ["expo-go", "setup"],
] as const)
  test(`a start that fails with ${why} is said, and the card says ${mark}`, async () => {
    const made = slowStarts();
    const phones = phonesOf(made.start);
    const phone = agentOn(phones);
    await phone.call("screen", {});
    made.starts[0]?.fail(new PhoneProblem(why, "What it shows"));
    await later(10);
    assert.match(said(await phone.call("screen", {})), /What it shows/);
    assert.equal(made.starts.length, 1);
    assert.equal(phone.why(), mark);
    // An app that does not open says nothing against the phone.
    const state = phones.status().platforms[0]?.state;
    assert.equal(state, why.startsWith("app-") ? "ready" : "broken");
    await phone.close();
  });

test("opening the app anew answers in time, and `open` again only joins it", async () => {
  let opens = 0;
  let shown = () => {};
  const made = slowStarts([], {
    open: () => {
      opens++;
      return new Promise<void>((done) => (shown = done));
    },
  });
  const phone = agentOn(phonesOf(made.start), { holdMs: 5 });
  await phone.call("screen", {});
  made.starts[0]?.done();
  await later(10);
  assert.equal(said(await phone.call("screen", {})), "seen");
  assert.match(said(await phone.call("screen", {}, true)), /is starting/);
  assert.match(said(await phone.call("screen", {}, true)), /is starting/);
  shown();
  await later(5);
  assert.equal(said(await phone.call("screen", {}, true)), "seen");
  assert.equal(opens, 1);
  await phone.close();
});

test("a phone nobody asks for is closed, and started again when wanted", async () => {
  const closed: string[] = [];
  const made = slowStarts(closed);
  const phone = agentOn(phonesOf(made.start), { idleMs: 20 });
  await phone.call("screen", {});
  made.starts[0]?.done();
  await soon(() => closed.length === 1);
  await phone.call("screen", {});
  await soon(() => made.starts.length === 2);
  assert.equal(closed.length, 1);
  await phone.close();
});

test("is given out while another holds it, though memory is short", async () => {
  const folder = folderOf();
  const phones = phonesOf(slowStarts().start, folder, 1);
  assert.deepEqual(phones.usable(), { why: "memory" });
  const other = await takeTurn({ folder, person: false, pollMs: 2 });
  assert.deepEqual(phones.usable(), { platform: "android" });
  other?.release();
});

const failing = (phones: Phones, control: () => Promise<Control>) =>
  agentPhone({
    phones,
    platform: "android",
    app,
    control,
    onActivity: () => {},
    timing: TIMING,
  });

for (const [how, control] of [
  [
    "answers with an error",
    () =>
      Promise.resolve({
        call: () =>
          Promise.resolve({
            content: [{ type: "text" as const, text: "device is offline" }],
            isError: true,
          }),
        close: () => Promise.resolve(),
      }),
  ],
  ["does not start", () => Promise.reject(new Error("no control"))],
] as const)
  test(`a control that ${how} on every call: the screen could not be read`, async () => {
    const made = slowStarts();
    const phone = failing(phonesOf(made.start), control);
    await phone.call("screen", {});
    made.starts[0]?.done();
    await later(10);
    await phone.call("screen", {});
    await phone.call("screen", {});
    assert.equal(phone.why(), "read");
    await phone.close();
  });

test("an app that opens after the last call was ready too late", async () => {
  const made = slowStarts();
  const phone = agentOn(phonesOf(made.start));
  await phone.call("screen", {});
  made.starts[0]?.done();
  await later(10);
  assert.equal(phone.why(), "late");
  await phone.close();
});

test("a phone that was busy at the last call was busy, also when freed after", async () => {
  const folder = folderOf();
  const other = await takeTurn({ folder, person: false, pollMs: 2 });
  const made = slowStarts();
  const phone = agentOn(phonesOf(made.start, folder));
  await phone.call("screen", {});
  other?.release();
  await soon(() => made.starts.length === 1);
  made.starts[0]?.done();
  await later(10);
  assert.equal(phone.why(), "busy");
  await phone.close();
});
