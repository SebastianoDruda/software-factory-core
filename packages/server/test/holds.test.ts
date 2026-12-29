import assert from "node:assert/strict";
import { test } from "node:test";
import { Held, Holds } from "../src/extensions/factory/builder/holds.ts";
import { until } from "./builder-waits.ts";

test("a Pause or Stop before the session is up still ends it", async () => {
  const holds = new Holds();
  holds.begin(1);
  holds.ask(1, "The owner pressed Stop");
  let up = false;
  let ended = false;
  const turn = holds.turn(
    1,
    () => {
      if (up) ended = true;
      return up;
    },
    async () => {
      up = true;
      await until(() => ended, "The session goes on.");
    },
  );
  await assert.rejects(turn, Held);
});
