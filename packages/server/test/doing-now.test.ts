import assert from "node:assert/strict";
import { test } from "node:test";

import { doingNow } from "../src/extensions/signals/auto-view.ts";
import { progressOf } from "../src/extensions/signals/try-out-read.ts";
import { group } from "./try-out-fixture.ts";

// What the line on Signals says is being done: trying only while a try-out
// runs, waiting when bugs only wait their turn.

const AT = "2026-01-05T10:00:00.000Z";
const bug = (id: string, state: "waiting" | "running" | null) =>
  group({
    id,
    title: `Bug ${id}`,
    tryOut: state && progressOf(state, AT),
  });

const IDLE = { sending: null, planning: null };
const waits = (count: number) => ({
  doing: "waiting",
  title: null,
  kind: null,
  waiting: count,
});

test("bugs that only wait are counted, one or many", () => {
  const one = [bug("G-1", "waiting"), bug("G-2", null)];
  assert.deepEqual(doingNow({ sorting: false, groups: one }, IDLE), waits(1));
  const many = [bug("G-1", "waiting"), bug("G-2", "waiting")];
  assert.deepEqual(doingNow({ sorting: false, groups: many }, IDLE), waits(2));
});

test("a running try-out is said with its title, whatever waits behind it", () => {
  const groups = [bug("G-1", "waiting"), bug("G-2", "running")];
  assert.deepEqual(doingNow({ sorting: false, groups }, IDLE), {
    doing: "trying",
    title: "Bug G-2",
    kind: "bug",
  });
});

test("nothing tried out and nothing waiting is said as nothing", () => {
  const groups = [bug("G-1", null)];
  assert.equal(doingNow({ sorting: false, groups }, IDLE), null);
});

test("sorting, planning and sending come before waiting", () => {
  const groups = [bug("G-1", "waiting"), bug("G-2", null)];
  const view = { sorting: false, groups };
  assert.equal(
    doingNow(view, { sending: null, planning: "G-2" })?.doing,
    "planning",
  );
  assert.equal(
    doingNow(view, { sending: "G-2", planning: null })?.doing,
    "sending",
  );
  assert.equal(doingNow({ ...view, sorting: true }, IDLE)?.doing, "sorting");
});
