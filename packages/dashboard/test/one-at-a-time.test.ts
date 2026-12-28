import assert from "node:assert/strict";
import { test } from "node:test";

import { oneAtATime } from "../src/lib/one-at-a-time.ts";

test("a second press is ignored until the first send has arrived or failed", async () => {
  const once = oneAtATime();
  let sent = 0;
  let arrive: () => void = () => {};
  let fail: () => void = () => {};
  const send = () => {
    sent += 1;
    return new Promise<void>((resolve, reject) => {
      arrive = resolve;
      fail = () => {
        reject(new Error("no server"));
      };
    });
  };
  once(send);
  once(send);
  assert.equal(sent, 1);
  arrive();
  await new Promise(setImmediate);
  once(send);
  assert.equal(sent, 2);
  fail();
  await new Promise(setImmediate);
  once(send);
  assert.equal(sent, 3);
});
