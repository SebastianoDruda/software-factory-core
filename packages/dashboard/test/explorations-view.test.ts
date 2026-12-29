import assert from "node:assert/strict";
import { test } from "node:test";

import { toStart } from "../src/extensions/explorations/board/prototype-shown.ts";

// The board starts its prototype by itself, so the canvas shows the real
// screen.

const pageWith = (
  status: string,
  things: { kind: string; key?: string; agreed: boolean }[],
  runs: { version: string; state: string }[],
  canRun = true,
) => ({ exploration: { status }, board: { things }, runs, canRun }) as never;

test("the agreed prototype starts, otherwise the newest, when none runs", () => {
  const a = { kind: "prototype", key: "A", agreed: false };
  const b = { kind: "prototype", key: "B", agreed: false };
  assert.equal(toStart(pageWith("exploring", [a, b], [])), "B");
  assert.equal(
    toStart(pageWith("exploring", [{ ...a, agreed: true }, b], [])),
    "A",
  );
  assert.equal(
    toStart(
      pageWith("exploring", [a, b], [{ version: "A", state: "running" }]),
    ),
    null,
  );
  assert.equal(
    toStart(pageWith("exploring", [a], [{ version: "A", state: "failed" }])),
    null,
  );
  assert.equal(toStart(pageWith("handed-off", [a], [])), null);
  assert.equal(toStart(pageWith("exploring", [], [])), null);
});

test("nothing starts by itself where a prototype cannot run", () => {
  const a = { kind: "prototype", key: "A", agreed: true };
  assert.equal(toStart(pageWith("exploring", [a], [], false)), null);
});
