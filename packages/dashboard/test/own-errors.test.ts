// What the page tells the server of Kobble's own errors: once for one that
// repeats quickly, and for a drawing's own mistake only when several stop.

import assert from "node:assert/strict";
import { test } from "node:test";

import { onStoppedDrawing, reportOwnError } from "../src/api/own-errors.ts";
import { sketchBroke } from "../src/extensions/explorations/board/sketch-broke.ts";

const sent: { where: string; error: string; times: number; page: string }[] =
  [];
globalThis.window = {
  location: { pathname: "/planning/X-1" },
} as unknown as typeof window;
globalThis.fetch = ((_url: string, init: { body: string }) => {
  sent.push(JSON.parse(init.body) as (typeof sent)[number]);
  return Promise.resolve(new Response());
}) as typeof fetch;

test("an error that repeats quickly is sent once, and the rest counted later", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  for (let i = 0; i < 50; i++) reportOwnError("page", "Error: loop");
  assert.equal(sent.length, 1);
  assert.equal(sent[0]?.page, "planning");
  t.mock.timers.tick(10_000);
  assert.deepEqual(
    sent.map((one) => one.times),
    [1, 49],
  );
  t.mock.timers.tick(10_000);
  reportOwnError("page", "Error: loop");
  assert.equal(sent.length, 3);
  sent.length = 0;
});

test("a mistake in one drawing's own script stays with it; in Kobble's part or in several it is Kobble's", () => {
  const offered: string[] = [];
  onStoppedDrawing((error) => offered.push(error));
  const own = "Uncaught ReferenceError: mine is not defined";
  sketchBroke({ sketch: "card-1", card: true, error: own });
  // The same drawing drawn again is still one.
  sketchBroke({ sketch: "card-1", card: true, error: own });
  sketchBroke({ sketch: "card-2", card: true, error: own });
  assert.equal(sent.length, 0);
  assert.equal(offered.length, 0);
  sketchBroke({ sketch: "card-3", card: true, error: own });
  assert.deepEqual(
    sent.map((one) => [one.where, one.times]),
    [["card", 3]],
  );
  sent.length = 0;
  sketchBroke({
    sketch: "card-4",
    card: false,
    error: "Uncaught ReferenceError: a is not defined",
    ours: true,
  });
  assert.deepEqual(
    sent.map((one) => one.where),
    ["sketch"],
  );
  assert.equal(offered.length, 2);
});
