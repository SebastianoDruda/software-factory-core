import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

import { mobileControl } from "../src/extensions/factory/phone/control.ts";
import { folderOf } from "./phone-fixtures.ts";

// The control of the phone keeps a server running that remembers a phone as
// it first saw it: one it once saw switched off stays "offline" to it. So
// each control has its own, gone with it (#1089).

const reader = [
  process.execPath,
  fileURLToPath(new URL("phone-reader.ts", import.meta.url)),
];

const alive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

async function whereOf() {
  const control = await mobileControl("/no/sdk", folderOf(), reader);
  const { content } = await control.call("where", {});
  const [first] = content;
  assert.ok(first?.type === "text");
  const said = JSON.parse(first.text) as { home: string; pid: number };
  return { ...said, close: control.close };
}

test("each control has a server of its own, stopped when it closes", async () => {
  const one = await whereOf();
  const two = await whereOf();
  assert.ok(one.home && two.home);
  assert.notEqual(one.home, two.home);
  assert.ok(alive(one.pid));
  await one.close();
  await two.close();
  // Already when the close is done.
  assert.equal(alive(one.pid) || alive(two.pid), false);
  assert.equal(existsSync(one.home), false);
});
