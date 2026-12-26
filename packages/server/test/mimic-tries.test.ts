import assert from "node:assert/strict";
import { test } from "node:test";

import {
  builderViewOf,
  type Running,
} from "../src/extensions/factory/builder/running.ts";
import { FACTORY_FLOW } from "../src/extensions/factory/flow-steps.ts";

// Mimic tries what Bolt built: the step says who does it, and a job on that
// step is told apart from one Bolt builds.

test("the step that tries a card is named after Mimic", () => {
  const step = FACTORY_FLOW.find((one) => one.id === "check-feature");
  assert.equal(step?.name, "Mimic tries it");
  // What keeps a project's own pages and flow working stays as it was.
  assert.equal(step.skill, "try-it");
  assert.equal(step.conversation, "own");
});

const job = (number: number, trying?: boolean): Running => ({
  job: { kind: "build", number, lane: "build" },
  title: `Card ${String(number)}`,
  steps: [],
  ...(trying === undefined ? {} : { trying }),
});

test("a job says when Mimic is trying its card", () => {
  const view = builderViewOf(
    new Map([
      [1, job(1)],
      [2, job(2, true)],
      [3, job(3, false)],
    ]),
    { on: true, problem: null },
  );
  const all = [view.working, ...view.also];
  assert.deepEqual(
    all.map((one) => one?.trying ?? false),
    [false, true, false],
  );
});
