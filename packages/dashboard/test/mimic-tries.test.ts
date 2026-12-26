import assert from "node:assert/strict";
import { test } from "node:test";

import { FACTORY_FLOW } from "../../server/src/extensions/factory/flow-steps.ts";
import { LOCALES } from "../src/i18n/locale.ts";
import { messagesIn } from "../src/i18n/messages.ts";
import { stepName, stepNamer } from "../src/extensions/factory/step-names.ts";
import { mimicTries } from "../src/extensions/factory/trying.ts";
import { stageOf } from "../src/extensions/factory/stage-line.ts";
import type { BuildSign } from "../src/api/schemas/build-sign.ts";
import type { FlowView } from "../src/api/schemas/flow.ts";
import { calmJobs } from "../src/lib/meet-view.ts";
import { koboldsDoing } from "../src/lib/shell-view.ts";
import type { WorkView } from "../src/api/client.ts";

// Mimic tries what Bolt built: its name on the step, on the card and in the
// row of faces, also for a card built by an older Kobble.

const en = messagesIn("en");
const flow = {
  line: FACTORY_FLOW.filter((one) => one.id !== "fix-checks"),
  fixers: [],
} as unknown as FlowView;
const sign = (step: string | null, state = "building") =>
  ({ state, step }) as BuildSign;

test("the step is a short sentence with Mimic in every language", () => {
  for (const locale of LOCALES) {
    const name = stepName(
      { id: "check-feature", name: "x" },
      messagesIn(locale),
    );
    assert.match(name, /^Mimic /, locale);
  }
});

test("an older Kobble's card still shows where it is on the line", () => {
  const view = { ...flow, lines: [] };
  const stage = stageOf(view, null, sign("Try it"), []);
  assert.equal(stage.now?.id, "check-feature");
  assert.equal(
    stage.steps.find((one) => one.mark === "current")?.id,
    "check-feature",
  );
});

test("a card is Mimic's while it is on the step that tries it", () => {
  assert.equal(mimicTries(sign("Mimic tries it"), flow), true);
  // Built on another computer by an older Kobble, under the old name.
  assert.equal(mimicTries(sign("Try it"), flow), true);
  assert.equal(stepNamer(flow, en)("Try it"), "Mimic tries it");
  assert.equal(mimicTries(sign("Build"), flow), false);
  assert.equal(mimicTries(sign("Mimic tries it", "stuck"), flow), false);
  assert.equal(mimicTries(sign(null), flow), false);
  assert.equal(mimicTries(null, flow), false);
});

test("a project's own step of that name is not Mimic's", () => {
  const own = {
    line: [{ id: "our-try", name: "Try it" }],
    fixers: [],
  } as unknown as FlowView;
  assert.equal(mimicTries(sign("Try it"), own), false);
  assert.equal(stepNamer(own, en)("Try it"), "Try it");
});

const job = (number: number, trying = false) => ({
  number,
  title: `Card ${String(number)}`,
  what: "building",
  activity: null,
  steps: [],
  ...(trying ? { trying } : {}),
});
const work = (working: object, also: object[] = []) =>
  ({ builder: { working, also } }) as unknown as WorkView;

test("Mimic works on the card it tries, Bolt on the one it builds", () => {
  const both = koboldsDoing(work(job(1, true), [job(2)]), [], false, en);
  assert.equal(both.builder, "Building #2 Card 2");
  assert.equal(both.tester, "Trying #1 Card 1");
  const only = koboldsDoing(work(job(1, true)), [], false, en);
  assert.equal(only.builder, undefined);
});

test("Mimic's calm words name the card, a test, or both", () => {
  const now = { tester: "x" };
  const calm = (card: number | null, testing: boolean) =>
    calmJobs(now, null, en, { card, testing }).tester;
  assert.equal(calm(7, false), "Trying #7");
  assert.equal(calm(null, true), "Testing with a persona");
  assert.equal(calm(7, true), "Trying #7 and testing with a persona");
});
