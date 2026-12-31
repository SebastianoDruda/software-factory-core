import assert from "node:assert/strict";
import { test } from "node:test";

import type { SortGroup } from "../src/api/schemas/signals.ts";
import { needOf } from "../src/extensions/signals/way-out.ts";
import { fireEvent, load, screen, server, shown } from "./mounted.ts";

// Doodle's box on an opened ticket: what each kind sends once the team has
// decided, and room for an idea of their own in all of them.

const answers = (...labels: string[]) => labels.map((label) => ({ label }));
const way = (name: string, asks: string[] = []) => ({
  name,
  lines: [`${name}.`],
  build: "x",
  details: asks.map((ask) => ({ ask, answers: answers("First", "Second") })),
});
const ticket = (patch: Partial<SortGroup>): SortGroup =>
  ({ id: "G-1", title: "A notice", type: "wish", ...patch }) as SortGroup;
const withWays = (...ways: ReturnType<typeof way>[]) =>
  ticket({
    plan: {
      state: "planned",
      kind: "wish",
      at: "2026-12-30T09:00:00.000Z",
      of: "x",
      lines: [],
      parts: [],
      answers: [],
      ask: "Where should it go?",
      ways,
    },
  });
const OPEN = ticket({
  opening: { ask: "When?", answers: answers("While I read", "Always") },
});

const press = (name: string | RegExp) => {
  fireEvent.click(screen.getByRole("button", { name }));
};

async function opened(group: SortGroup) {
  const at = server();
  const [Box, useThingAct] = await Promise.all([
    load(
      group.opening
        ? "/src/extensions/signals/opening-box.tsx"
        : "/src/extensions/signals/plan-box.tsx",
      group.opening ? "OpeningBox" : "PlanBox",
    ),
    load("/src/extensions/signals/use-thing-act.ts", "useThingAct"),
  ]);
  const act = useThingAct as unknown as (
    ...on: unknown[]
  ) => Record<string, unknown>;
  await shown(Box, () => ({
    group,
    acting: act(group, null, () => undefined),
    onSaid: () => undefined,
  }));
  return at;
}

test("a row says what the ticket needs", () => {
  assert.equal(needOf(ticket({})), null);
  assert.deepEqual(needOf(withWays(way("A"), way("B"))), {
    need: "pick",
    ways: 2,
    questions: 0,
  });
  assert.equal(needOf(withWays(way("A"), way("B", ["How?"])))?.need, "decide");
  assert.deepEqual(needOf(OPEN), { need: "together" });
});

test("where picking settles it, each way is sent by its own button", async () => {
  const at = await opened(withWays(way("Above"), way("Corner")));
  press("Let Bolt build it: Corner");
  assert.deepEqual(at.sent, [{ group: "G-1", picked: { way: "Corner" } }]);
});

test("a way with questions goes with the suggested answers but the one tapped", async () => {
  const at = await opened(withWays(way("Above", ["How?", "Where?"]), way("B")));
  press("Above");
  fireEvent.click(
    screen.getAllByRole("button", { name: "Second" })[1] as never,
  );
  // Another way looked at meanwhile: the answers stay.
  press("B");
  press("Above");
  press("Let Bolt build it");
  assert.deepEqual(at.sent, [
    {
      group: "G-1",
      picked: {
        way: "Above",
        answers: [
          { ask: "How?", answer: "First" },
          { ask: "Where?", answer: "Second" },
        ],
      },
    },
  ]);
});

test("an answer to the first question opens the exploration", async () => {
  const first = await opened(OPEN);
  press("While I read");
  assert.deepEqual(first.sent, [
    { group: "G-1", picked: { way: "While I read" } },
  ]);
});

test("an idea of one's own can be built or explored, whatever Doodle drew", async () => {
  const at = await opened(OPEN);
  fireEvent.change(screen.getByRole("textbox"), {
    target: { value: " Fold the list " },
  });
  assert.ok(screen.getByRole("button", { name: "Let Bolt build it" }));
  fireEvent.click(
    screen.getAllByRole("button", { name: "Explore with Doodle" })[0] as never,
  );
  assert.deepEqual(at.sent, [
    { group: "G-1", picked: { own: "Fold the list" } },
  ]);
});
