import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  restartLog,
  Restarts,
  type RestartMember,
  type RestartWaits,
  WAITING_FOR_KOBOLDS,
} from "../src/updates/restarts.ts";
import type { AtWork } from "../src/plugs/extension.ts";
import { until } from "./waiting.ts";

// The one place that decides about a restart, with pretend projects: what it
// waits for, what it holds, and what it writes down.

function setUp(restart: () => Promise<void> = () => Promise.resolve()) {
  const done: string[] = [];
  const notes: string[] = [];
  const restarts = new Restarts({
    restart: (reasons, running) => {
      done.push(
        `restart ${reasons.map((one) => one.project).join("+")} ${JSON.stringify(running)}`,
      );
      return restart();
    },
    note: (line) => notes.push(line),
    waitMs: 1,
  });
  return { restarts, done, notes };
}

function project(name: string, done: string[]) {
  const state: {
    work: AtWork | null;
    held: (string | null)[];
    waits: (RestartWaits | null)[];
  } = { work: null, held: [], waits: [] };
  const member: RestartMember = {
    name,
    folder: `/${name}`,
    atWork: () => state.work,
    hold: (why) => state.held.push(why),
    waits: (waits) => state.waits.push(waits),
    ending: () => done.push(`ending ${name}`),
    parts: () => ["web"],
  };
  return { state, member };
}

const reason = (name: string) => ({
  project: name,
  from: "0.1.0",
  to: "0.2.0",
});

test("another project's card building keeps the restart waiting; then one restart, with why written first", async () => {
  const { restarts, done, notes } = setUp();
  const shop = project("shop", done);
  const portal = project("portal", done);
  restarts.join(shop.member);
  restarts.join(portal.member);
  portal.state.work = { cards: [1123, 1149] };
  const asked = restarts.ask(reason("shop"));
  await until(() => shop.state.waits.length > 3);
  assert.deepEqual(done, []);
  assert.deepEqual(shop.state.held, [WAITING_FOR_KOBOLDS]);
  assert.deepEqual(portal.state.held, [WAITING_FOR_KOBOLDS]);
  // The updated project's page says what for, too.
  assert.deepEqual(shop.state.waits[0], [
    { project: "portal", cards: [1123, 1149] },
  ]);
  assert.deepEqual(notes, [
    "Kobble waits to start again (the update of shop brought 0.2.0 (running 0.1.0)) for portal #1123, #1149.",
  ]);
  portal.state.work = null;
  await asked;
  assert.deepEqual(done, [
    "ending shop",
    "ending portal",
    'restart shop [{"folder":"/shop","parts":["web"]},{"folder":"/portal","parts":["web"]}]',
  ]);
  assert.match(notes[1] ?? "", /^Kobble starts again: the update of shop/);
  assert.match(notes[1] ?? "", /No kobold is at work in shop, portal\.$/);
});

test("two projects updated together make one restart", async () => {
  const { restarts, done } = setUp();
  const shop = project("shop", done);
  restarts.join(shop.member);
  shop.state.work = { cards: [] };
  const first = restarts.ask(reason("shop"));
  const second = restarts.ask(reason("portal"));
  shop.state.work = null;
  await Promise.all([first, second]);
  assert.deepEqual(
    done
      .filter((line) => line.startsWith("restart"))
      .map((l) => l.slice(0, 19)),
    ["restart shop+portal"],
  );
});

test("a project opened while the restart waits takes no new card either", async () => {
  const { restarts, done } = setUp();
  const shop = project("shop", done);
  restarts.join(shop.member);
  shop.state.work = { cards: [1] };
  const asked = restarts.ask(reason("shop"));
  const late = project("late", done);
  restarts.join(late.member);
  assert.deepEqual(late.state.held, [WAITING_FOR_KOBOLDS]);
  shop.state.work = null;
  await asked;
});

test("starting again that fails lets every builder go again, and says so", async () => {
  const { restarts, done, notes } = setUp(() =>
    Promise.reject(new Error("no start")),
  );
  const shop = project("shop", done);
  const portal = project("portal", done);
  restarts.join(shop.member);
  restarts.join(portal.member);
  await assert.rejects(restarts.ask(reason("shop")), /no start/);
  assert.deepEqual(shop.state.held, [WAITING_FOR_KOBOLDS, null]);
  assert.deepEqual(portal.state.held, [WAITING_FOR_KOBOLDS, null]);
  assert.match(notes.at(-1) ?? "", /could not start again: .*no start/);
});

test("a person's stop ends the wait at once: nothing starts again", async () => {
  const done: string[] = [];
  const restarts = new Restarts({
    restart: () => Promise.reject(new Error("must not")),
    // Longer than the test may take.
    waitMs: 60_000,
  });
  const shop = project("shop", done);
  restarts.join(shop.member);
  shop.state.work = { cards: [1] };
  const asked = restarts.ask(reason("shop"));
  restarts.close();
  await asked;
  assert.deepEqual(done, []);
});

test("the restart log is a file in Kobble's home folder", (t) => {
  t.mock.method(process.stdout, "write", () => true);
  const home = join(mkdtempSync(join(tmpdir(), "restart-log-")), "home");
  restartLog(home)("Kobble starts again: because.");
  assert.match(
    readFileSync(join(home, "restarts.log"), "utf8"),
    /^\d{4}-\d\d-\d\dT.* Kobble starts again: because\.\n$/,
  );
});
