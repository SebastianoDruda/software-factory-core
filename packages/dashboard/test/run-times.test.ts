import assert from "node:assert/strict";
import { test } from "node:test";

import {
  afterMs,
  beforeMs,
  goingOn,
  type HistoryStep,
  tookMs,
  unexplainedMs,
} from "../src/extensions/factory/run-times.ts";

// A run's history says how long each step took and what of it nothing
// recorded explains.

const at = (minute: number) => new Date(minute * 60_000).toISOString();
const min = (ms: number) => ms / 60_000;

const step = (over: Partial<HistoryStep>): HistoryStep => ({
  step: "checks",
  at: at(0),
  outcome: "passed",
  note: null,
  reason: null,
  ...over,
});

const run = (ended: string | null, steps: HistoryStep[]) =>
  ({ ended, steps }) as Parameters<typeof goingOn>[0];

test("a step took from its start to its end, or so far while it goes on", () => {
  assert.equal(min(tookMs(step({ ended: at(45) }), false, 0) ?? 0), 45);
  const on = step({ outcome: "now" });
  assert.equal(goingOn(run(null, [on]), on), true);
  assert.equal(min(tookMs(on, true, 16 * 60_000) ?? 0), 16);
});

test("a step cut off has no time: its end was never written", () => {
  const cut = step({ outcome: "now", reason: "interrupted" });
  assert.equal(goingOn(run(null, [cut]), cut), false);
  assert.equal(tookMs(cut, false, 60_000), null);
  assert.equal(unexplainedMs(cut, false, 60_000), 0);
});

test("parts side by side are counted once; the rest is unexplained", () => {
  const slow = step({
    ended: at(60),
    parts: [
      { what: "command", at: at(0), ended: at(20) },
      { what: "command", at: at(5), ended: at(15) },
      { what: "github", at: at(50), ended: at(55) },
    ],
  });
  assert.equal(min(unexplainedMs(slow, false, 0)), 35);
  const waiting = step({
    outcome: "now",
    parts: [{ what: "merge-turn", at: at(2) }],
  });
  assert.equal(min(unexplainedMs(waiting, true, 30 * 60_000)), 2);
});

test("time between steps and after the last one is seen", () => {
  const first = step({ ended: at(1) });
  const second = step({ at: at(17), ended: at(18) });
  assert.equal(min(beforeMs(first, second)), 16);
  assert.equal(beforeMs(undefined, first), 0);
  assert.equal(min(afterMs(run(at(48), [first, second]))), 30);
  assert.equal(afterMs(run(null, [first])), 0);
});
