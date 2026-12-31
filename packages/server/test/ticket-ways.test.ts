import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";

import { ideasOffer } from "../src/extensions/explorations/ideas.ts";
import type { SortGroup } from "../src/extensions/signals/sorter-helpers.ts";
import type { IdeasPlug } from "../src/plugs/ideas.ts";
import type { PersonasPlug } from "../src/plugs/personas.ts";
import { autoStage, clearBug, over, type Stage, wish } from "./auto-stage.ts";

// What Doodle prepares on a ticket besides one plan: ways to pick from, ways
// with small questions, and the question an open one is explored from.

const picture = (words: string) => `<div style="color:#2f56d9">${words}</div>`;

const WAYS = {
  ways: {
    ask: "Where should the notice go?",
    parts: {
      product: "It covers nothing.",
      tech: "The notice there is.",
      ux: "As before.",
    },
    ways: [
      {
        name: "Above the basket",
        hint: "Stays where you look",
        lines: ["The notice sits above the basket."],
        picture: picture("Above"),
        build: "Move it up.",
        details: [
          {
            ask: "How long does it stay?",
            answers: [
              { label: "Until the next step" },
              { label: "10 seconds" },
            ],
          },
        ],
      },
      {
        name: "In the top corner",
        lines: ["The notice shows at the top right."],
        picture: picture("Corner"),
        build: "Pin it to the corner.",
      },
    ],
  },
};

const OPENING = {
  explore: {
    ask: "When is the list in your way?",
    answers: [
      { label: "While I read", picture: picture("Reading") },
      { label: "All the time", picture: picture("Always") },
    ],
  },
};

const { ticket } = clearBug();
const open = (id: string, patch: Partial<SortGroup> = {}) =>
  wish(id, { way: "open", ...(ticket ? { ticket } : {}), ...patch });

async function planned(
  t: TestContext,
  plans: unknown[],
  groups: SortGroup[] = [open("G-1")],
): Promise<Stage> {
  t.mock.timers.enable({ apis: ["Date", "setInterval"], now: 1_000_000 });
  const stage = autoStage({ groups, plans });
  stage.auto.start();
  await over(stage);
  stage.auto.close();
  return stage;
}

const ideasOf = (stage: Stage): IdeasPlug =>
  ideasOffer({
    store: () => stage.store,
    personas: () => ({ get: () => ({}) }) as unknown as PersonasPlug,
    prototype: () => Promise.resolve(""),
    tested: () => undefined,
    busy: () => false,
  });

test("the way picked goes to Bolt with its answers, and the other is named as not chosen", async (t) => {
  const stage = await planned(t, [WAYS]);
  assert.equal(stage.thing()?.plan?.ways?.length, 2);
  assert.throws(() => {
    stage.sorter.pick("G-1", { picked: { way: "Somewhere else" } });
  }, /not there/);
  stage.sorter.pick("G-1", {
    picked: {
      way: "Above the basket",
      answers: [{ ask: "How long does it stay?", answer: "10 seconds" }],
    },
  });
  const done = await stage.sorter.handOff("G-1", stage.host.cards);
  assert.equal(done.got, "Above the basket");
  const [card = ""] = stage.comments;
  assert.match(card, /Move it up\./);
  assert.match(card, /How long does it stay\? \*\*10 seconds\*\*/);
  assert.match(card, /Not chosen: In the top corner/);
  assert.doesNotMatch(card, /Pin it to the corner/);
});

test("a bug with ways to pick from never goes to Bolt by itself", async (t) => {
  const parts = { wrong: "x", why: "x", fix: "x", elsewhere: "x", proof: "x" };
  t.mock.timers.enable({ apis: ["Date", "setInterval"], now: 1_000_000 });
  const stage = autoStage({ plans: [{ ways: { ...WAYS.ways, parts } }] });
  stage.auto.switch({ sortAndPlan: true, fixBugs: true });
  stage.auto.start();
  await over(stage);
  assert.equal(stage.thing()?.plan?.ways?.length, 2);
  assert.deepEqual(stage.did, []);
  stage.auto.close();
});

test("the team's own idea goes instead of Doodle's plan, also on a ticket without one", async (t) => {
  const own = { picked: { own: "Let people fold the list" } };
  for (const plans of [WAYS, OPENING]) {
    const stage = await planned(t, [plans]);
    t.mock.timers.reset();
    stage.sorter.pick("G-1", own);
    const done = await stage.sorter.handOff("G-1", stage.host.cards);
    assert.equal(done.got, "Let people fold the list");
    assert.match(stage.comments[0] ?? "", /own idea[^]*fold the list/);
    assert.doesNotMatch(stage.comments[0] ?? "", /Doodle's plan\n/);
  }
});

test("an answer to the first question opens the exploration with every sketch on its board", async (t) => {
  const stage = await planned(t, [OPENING]);
  assert.equal(stage.thing()?.opening?.answers.length, 2);
  stage.sorter.pick("G-1", { picked: { way: "All the time" } });
  const { id } = stage.sorter.explore("G-1", ideasOf(stage));
  assert.ok(id);
  assert.match(
    stage.store.get("explorations", id)?.idea ?? "",
    /When is the list in your way\? \*\*All the time\*\*/,
  );
  const drawn = stage.store
    .board(id)
    .things.flatMap((one) =>
      one.kind === "drawing" ? [[one.title, one.way, one.reaction]] : [],
    );
  assert.deepEqual(drawn, [
    ["While I read", "A", undefined],
    ["All the time", "B", "yes"],
  ]);
});

test("Doodle thinks ahead for three open tickets at a time, each once", async (t) => {
  const stage = await planned(
    t,
    [OPENING],
    [1, 2, 3, 4].map((n) => open(`G-${String(n)}`)),
  );
  assert.equal(stage.planning().length, 3);
  assert.equal(stage.thing("G-4")?.opening, undefined);
});
