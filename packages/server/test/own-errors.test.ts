// An error of Kobble itself comes into Signals once, counted, and only when
// the project is Kobble's repository.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { after, test } from "node:test";

import { KobbleStore } from "@software-factory/core";
import { GIT } from "@software-factory/knowledge-base";

import { caughtOf } from "../src/extensions/signals/caught.ts";
import { signalsOffer } from "../src/extensions/signals/offer.ts";
import { ticketOf } from "../src/extensions/signals/ticket-text.ts";
import {
  caughtByServer,
  cleaned,
  counted,
  keyOf,
  ownErrorsOf,
} from "../src/own-errors.ts";

const made: string[] = [];
after(() => {
  for (const folder of made) rmSync(folder, { recursive: true, force: true });
});

// A project whose package is named `name`, its signals, and what its page
// and server can say to Kobble's own errors.
function projectNamed(name: string, env: NodeJS.ProcessEnv = {}) {
  const project = mkdtempSync(join(tmpdir(), "own-errors-"));
  made.push(project);
  writeFileSync(join(project, "package.json"), JSON.stringify({ name }));
  mkdirSync(join(project, "factory", "kobble"), { recursive: true });
  const store = new KobbleStore(join(project, "factory"));
  const offer = signalsOffer(
    () => store,
    () => null,
  );
  const signals = {
    ...offer,
    caught: caughtOf({ project, store: () => store, report: offer.report }),
  };
  const own = ownErrorsOf({
    project,
    signals: () => signals,
    changed: () => {},
    env,
  });
  const say = async (error: string, more: Record<string, unknown> = {}) =>
    (await own.routes["POST /api/kobble/own-error"]?.(
      {
        where: "card",
        error,
        page: "planning",
        version: "0.16.8",
        times: 1,
        ...more,
      },
      new URL("http://localhost/api/kobble/own-error"),
    )) as { kept: boolean };
  return { project, store, say, close: own.close };
}

const kobble = (env?: NodeJS.ProcessEnv) =>
  projectNamed("software-factory-core", env);

test("ten broken cards make one signal, counted ten times, with the version", async () => {
  const { store, say, close } = kobble();
  // The names a release build shortens differ, the error is the same.
  for (let i = 0; i < 10; i++)
    await say(`ReferenceError: ${i % 2 ? "Xe" : "a"} is not defined`);
  const [signal, ...rest] = store.all("signals");
  assert.equal(rest.length, 0);
  assert.equal(signal?.caught?.times, 10);
  assert.equal(signal.version, "0.16.8");
  assert.equal(signal.title, "A card on the board stopped working");
  assert.match(signal.text, /is not defined/);
  assert.match(signal.text, /Kobble 0\.16\.8, on the Planning page\./);
  assert.equal(signal.status, "new");
  close();
});

test("another project keeps nothing, and neither does a copy that is only tried", async () => {
  for (const one of [
    projectNamed("acme"),
    kobble({ KOBBLE_TRIAL: "1" }),
    kobble({ FACTORY_TRY_CARD: "7" }),
  ]) {
    assert.deepEqual(await one.say("TypeError: x is not a function"), {
      kept: false,
    });
    assert.deepEqual(one.store.all("signals"), []);
    one.close();
  }
});

test("a lost connection and a harmless notice are not counted", () => {
  for (const error of [
    "TypeError: Failed to fetch",
    "Error: read ECONNRESET",
    "ResizeObserver loop completed with undelivered notifications.",
    "Script error.",
  ])
    assert.equal(counted(error), false, error);
  assert.equal(counted("TypeError: x is not a function"), true);
});

test("no folder, project name or quoted word is in the signal or in the ticket made from it", async () => {
  const { project, store, say, close } = kobble();
  await say(
    `Error: cannot open /home/ada/My Projects/secret-shop/notes.md for ${basename(project)}: “Call Anna today”`,
  );
  const signals = store.all("signals");
  const ticket = ticketOf(
    {
      title: "Cards stop",
      about: "",
      detail: signals[0]?.text ?? "",
      topic: "",
      recurs: undefined,
    },
    signals,
  );
  for (const words of [signals[0]?.text ?? "", ticket?.body ?? ""]) {
    assert.match(words, /cannot open/);
    for (const hidden of ["ada", "secret-shop", "notes.md", "Anna"])
      assert.doesNotMatch(words, new RegExp(hidden));
    assert.doesNotMatch(words, new RegExp(basename(project)));
  }
  close();
});

test("cleaning keeps the property the code read, and drops other data", () => {
  assert.equal(
    cleaned("TypeError: Cannot read properties of undefined (reading 'map')"),
    "TypeError: Cannot read properties of undefined (reading 'map')",
  );
  assert.equal(
    cleaned("SyntaxError: Unexpected token 'H', \"Hello Ada\" is not JSON"),
    "SyntaxError: Unexpected token …, … is not JSON",
  );
  assert.equal(cleaned('ZodError: [{"expected":"Ada"}]'), "ZodError: …");
  assert.equal(
    cleaned("Error: sent ada@example.com to https://x.test/a/b"),
    "Error: sent … to …",
  );
  assert.equal(
    keyOf("frame", "a is not a function"),
    keyOf("frame", "Qe is not a function"),
  );
  assert.notEqual(
    keyOf("frame", "render is not a function"),
    keyOf("frame", "measure is not a function"),
  );
});

test("a mistake that comes back in a version with its repair is a new signal and says so", async () => {
  const { project, store, say, close } = kobble();
  const git = (...args: string[]) =>
    execFileSync(GIT, ["-C", project, ...args], { stdio: "ignore" });
  git("init", "-q");
  const commit = (message: string) => {
    git(
      "-c",
      "user.name=t",
      "-c",
      "user.email=t@example.com",
      "commit",
      "-q",
      "--allow-empty",
      "-m",
      message,
    );
  };
  commit("start");
  await say("TypeError: boom is not a function");
  const [first] = store.all("signals");
  assert.ok(first);
  store.put("signals", { ...first, status: "fixed", to: "#12" });
  commit("#12 Repair it");
  git("tag", "v0.16.9");

  // An older Kobble still has the mistake: counted on the same one.
  await say("TypeError: boom is not a function");
  assert.equal(store.all("signals").length, 1);
  assert.equal(store.all("signals")[0]?.caught?.times, 2);

  await say("TypeError: boom is not a function", { version: "0.16.9" });
  const [, back, ...rest] = store.all("signals");
  assert.equal(rest.length, 0);
  assert.equal(back?.status, "new");
  assert.match(
    back.text,
    /came back after the fix of #12, which is in v0\.16\.9/,
  );
  await say("TypeError: boom is not a function", { version: "0.16.9" });
  assert.equal(store.all("signals")[1]?.caught?.times, 2);
  close();
});

test("errors whose words keep changing do not fill Signals", async () => {
  const { store, say, close } = kobble();
  for (let i = 0; i < 25; i++)
    await say(
      `Error: ${"abcdefghijklmnopqrstuvwxy".charAt(i).repeat(5)} broke`,
    );
  assert.equal(store.all("signals").length, 10);
  close();
});

test("an error of the server nobody caught is kept while its factory runs", async () => {
  const { store, close } = kobble();
  caughtByServer(new TypeError("boom"));
  for (let i = 0; i < 100 && store.all("signals").length === 0; i++)
    await new Promise((resolve) => setImmediate(resolve));
  const [signal] = store.all("signals");
  assert.equal(signal?.title, "Kobble's server hit an error");
  assert.match(signal.text, /TypeError: boom/);
  close();
});
