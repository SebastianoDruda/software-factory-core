import assert from "node:assert/strict";
import { test } from "node:test";

import { afterUpdate, whenCurrent } from "../src/updates/served.ts";

// What follows an update: installing, and starting the products again, or
// asking for Kobble to start again when the Kobble on disk is another one.
// Waiting for the kobolds is restarts.test.ts.

function steps() {
  const said: string[] = [];
  const done: string[] = [];
  const options = {
    install: () => {
      done.push("install");
      return Promise.resolve();
    },
    newVersion: (): { from: string; to: string } | null => null,
    restartRunning: () => {
      done.push("products");
      return Promise.resolve();
    },
    askRestart: (version: { from: string; to: string }) => {
      done.push(`factory ${version.from} to ${version.to}`);
      return Promise.resolve();
    },
  };
  const say = (step: string) => said.push(step);
  return { said, done, options, say };
}

const NEWER = { from: "0.1.0", to: "0.2.0" };
const newer = () => NEWER;

test("after an update without package changes, the running products start again", async () => {
  const { said, done, options, say } = steps();
  await afterUpdate(options)(["src/app.ts"], say);
  assert.deepEqual(done, ["products"]);
  assert.deepEqual(said, ["Starting the products again"]);
});

test("package files that leave the running Kobble as it is are installed, no restart", async () => {
  // The case of 27 Dec: another project's upgrade pinned a newer Kobble,
  // the one that runs stayed.
  const { done, options, say } = steps();
  await afterUpdate(options)(["package.json", "package-lock.json"], say);
  assert.deepEqual(done, ["install", "products"]);
});

test("a new version on disk asks for the factory to start again, with both versions", async () => {
  const one = steps();
  await afterUpdate({ ...one.options, newVersion: newer })(
    ["package.json"],
    one.say,
  );
  assert.deepEqual(one.done, ["install", "factory 0.1.0 to 0.2.0"]);
  assert.deepEqual(one.said, [
    "Installing what the changes need",
    "Starting the factory again on the new Kobble",
  ]);
  const two = steps();
  await afterUpdate({
    ...two.options,
    newVersion: newer,
    askRestart: undefined,
  })(["package.json"], two.say);
  assert.deepEqual(two.done, ["install", "products"]);
});

test("an update that found nothing new still asks when the Kobble on disk changed", async () => {
  // Coval, 11 Dec: the upgrade came by a pull by hand; the update after it
  // changed no package file, and the factory kept the old Kobble.
  const one = steps();
  await whenCurrent({ ...one.options, newVersion: newer })(one.say);
  assert.deepEqual(one.done, ["factory 0.1.0 to 0.2.0"]);
  const two = steps();
  await whenCurrent(two.options)(two.say);
  await whenCurrent({
    ...two.options,
    newVersion: newer,
    askRestart: undefined,
  })(two.say);
  assert.deepEqual(two.done, []);
});

test("an update that only changed Kobble's source never starts the factory again nor builds its page", async () => {
  // Kobble's own factory runs the release it pins: a merged pull request
  // changes the folder, not what runs (#636).
  const one = steps();
  await afterUpdate(one.options)(
    ["packages/server/src/app.ts", "packages/dashboard/src/app.tsx"],
    one.say,
  );
  assert.deepEqual(one.done, ["products"]);
  assert.deepEqual(one.said, ["Starting the products again"]);
});
