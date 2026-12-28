import assert from "node:assert/strict";
import { test } from "node:test";

import type { CardView, WorkView } from "../src/api/client.ts";
import { type HomeInput, tilesOf, waitingOf } from "../src/lib/home-view.ts";
import { loopOf } from "../src/lib/home-loop.ts";
import { updateRow } from "../src/features/updates/updates-model.ts";
import type { UpdatesView } from "../src/api/schemas/updates.ts";

function card(
  number: number,
  stage: CardView["stage"],
  more: Partial<CardView> = {},
): CardView {
  return {
    number,
    title: `Card ${String(number)}`,
    stage,
    column: "",
    url: `https://github.com/acme/shop/issues/${String(number)}`,
    pullRequest: null,
    closed: false,
    asks: false,
    ...more,
  };
}

function work(
  cards: CardView[],
  asking: WorkView["asking"] = [],
  on = true,
): WorkView {
  return {
    cards,
    problem: null,
    read: "2026-11-19T10:00:00Z",
    builder: {
      on,
      working: null,
      also: [],
      activity: null,
      steps: [],
      problem: null,
    },
    coach: { on: false } as WorkView["coach"],
    asking,
  };
}

const row = (
  id: string,
  line: string | null,
  more: Partial<HomeInput["exploring"][number]> = {},
) =>
  ({
    id,
    title: `Exploration ${id}`,
    line,
    busy: null,
    handOff: null,
    ...more,
  }) as HomeInput["exploring"][number];

const signal = (text: string) => ({ text }) as HomeInput["signals"][number];

const input = (more: Partial<HomeInput> = {}): HomeInput => ({
  work: null,
  signals: [],
  groups: [],
  waiting: 0,
  exploring: [],
  products: [],
  ...more,
});

const need = (key: string, more: object = {}) => ({
  key,
  name: `Key ${key}`,
  set: false,
  ...more,
});

const products = [
  {
    id: "shop",
    name: "Shop",
    setup: [
      need("GOOGLE"),
      need("SET", { set: true }),
      need("LATER", { hidden: true }),
    ],
  },
] as unknown as HomeInput["products"];

test("Needs you lists every kind of thing, in their order", () => {
  const waiting = waitingOf(
    input({
      work: work(
        [
          card(54, "todo"),
          card(55, "review"),
          card(56, "review", { merging: { phase: "tests", resolve: false } }),
          card(57, "review", { closed: true }),
          card(58, "doing"),
        ],
        [{ number: 58, title: "Export", url: "", text: "", ask: null }],
        false,
      ),
      signals: [signal("Export button missing on iPad")],
      waiting: 3,
      exploring: [
        row("X-1", "Which way?"),
        row("X-2", null, { handOff: { parts: 3, running: false } }),
        row("X-9", "Shown as a tile"),
        row("X-10", "Also a tile"),
      ],
      products,
    }),
    { tiles: true },
  );
  assert.deepEqual(
    waiting.map((item) => [item.kind, item.title, item.about]),
    [
      ["off", "Bolt is off", "1 card waits"],
      ["decide", "Export", "Your decision"],
      ["question", "Exploration X-1", "Doodle has a question"],
      ["review", "Card 55", "Ready for you to look"],
      ["handoff", "Exploration X-2", "Hand-off not finished, 3 parts"],
      ["key", "Key GOOGLE", "For Shop"],
      ["sort", "3 waiting in Signals", "Export button missing on iPad"],
    ],
  );
});

test("a question is said once: as a tile, or as a row when no tile shows it", () => {
  const exploring = [row("X-9", "Which way?"), row("X-10", "Which colour?")];
  const questions = (tiles: boolean, more = exploring) =>
    waitingOf(input({ exploring: more }), { tiles }).map((one) => one.title);
  assert.deepEqual(questions(true), []);
  assert.deepEqual(questions(false), ["Exploration X-9", "Exploration X-10"]);
  assert.deepEqual(questions(true, [...exploring, row("X-11", null)]), [
    "Exploration X-9",
  ]);
  assert.deepEqual(
    tilesOf([...exploring, row("X-11", null)]).map((one) => one.id),
    ["X-11", "X-10"],
    "the two latest",
  );
});

test("nothing waits on an empty factory, and Bolt off without a waiting card says nothing", () => {
  assert.deepEqual(waitingOf(input(), { tiles: true }), []);
  const off = work([card(1, "todo", { planned: true })], [], false);
  assert.deepEqual(waitingOf(input({ work: off }), { tiles: true }), []);
  const one = waitingOf(input({ waiting: 1 }), { tiles: true });
  assert.equal(one[0]?.title, "1 waiting in Signals");
});

test("every row is listed, however many there are", () => {
  const cards = Array.from({ length: 9 }, (_, at) => card(at + 1, "review"));
  const waiting = waitingOf(input({ work: work(cards) }), { tiles: true });
  assert.equal(waiting.length, 9);
});

test("the loop counts each stage and shows its latest two", () => {
  const loop = loopOf(
    input({
      work: work([
        card(1, "todo"),
        card(2, "doing"),
        card(3, "review"),
        card(4, "done"),
        card(5, null, { closed: true }),
      ]),
      signals: [signal("a"), signal("b"), signal("c")],
      waiting: 3,
      exploring: [row("X-1", null)],
    }),
  );
  assert.deepEqual(
    loop.map((stage) => [stage.id, stage.count, stage.says, stage.items]),
    [
      ["signals", 3, "waiting", ["a", "b"]],
      ["explore", 1, "being explored", ["Exploration X-1"]],
      ["build", 2, "to build, 1 to review", ["Card 3", "Card 1"]],
      ["done", 2, "merged", ["Card 4", "Card 5"]],
    ],
  );
  const empty = loopOf(input());
  assert.equal(empty[2]?.says, "to build");
});

test("the loop follows the order of work: stages of removed extensions leave, a team's own shows without a count", () => {
  const empty = input();
  const place = (id: string, own: boolean, by = "Factory") => ({
    id,
    name: id.toUpperCase(),
    by,
    own,
  });
  const loop = loopOf(empty, undefined, undefined, [
    place("signals", true),
    place("build", true),
    place("check", false, "Checks"),
    place("done", true),
    place("release", true),
  ]);
  assert.deepEqual(
    loop.map((stage) => [stage.id, stage.count, stage.says]),
    [
      ["signals", 0, "waiting"],
      ["build", 0, "to build"],
      ["check", null, "Checks"],
      ["done", 0, "merged"],
    ],
  );
});

test("a team's stage shows how many cards it holds: the open ones labelled with it", () => {
  const place = {
    id: "check",
    name: "Check",
    by: "Checks",
    own: false,
  };
  const says = (cards: CardView[]) => {
    const held = input({ work: work(cards) });
    const [stage] = loopOf(held, undefined, undefined, [place]);
    return [stage?.count, stage?.says];
  };
  assert.deepEqual(says([]), [null, "Checks"]);
  assert.deepEqual(says([card(1, "doing", { held: "check" })]), [
    1,
    "piece of work",
  ]);
  // Another stage's, finished, and closed cards are not in it.
  assert.deepEqual(
    says([
      card(1, "review", { held: "check" }),
      card(2, "review", { held: "other" }),
      card(3, "done", { held: "check" }),
      card(4, "doing", { held: "check", closed: true }),
      card(5, "todo", { held: "check" }),
      card(6, "todo"),
    ]),
    [2, "pieces of work"],
  );
});

const quiet = {
  byItself: false,
  looking: false,
  updating: false,
  waiting: { count: 0, titles: [] },
  blocked: null,
  offline: false,
  lastLookAt: null,
  lastUpdate: null,
  step: null,
  restartWaits: null,
  release: {
    newest: null,
    pullRequest: null,
    upgrading: null,
    problem: null,
    unreleased: 0,
  },
};

test("the sidebar's update row shows only when something needs the owner", () => {
  assert.equal(updateRow(quiet), null);
  assert.deepEqual(
    updateRow({
      ...quiet,
      updating: true,
      step: "Installing what the changes need",
    }),
    {
      tone: "busy",
      title: "Updating…",
      text: "Installing what the changes need",
    },
  );
  const ready = { ...quiet, waiting: { count: 3, titles: ["Export as CSV"] } };
  assert.deepEqual(updateRow(ready), {
    tone: "new",
    title: "3 changes ready",
    text: "Export as CSV",
  });
  assert.equal(
    updateRow({
      ...ready,
      blocked: { reason: "2 file(s) were changed by hand", files: [] },
    })?.tone,
    "blocked",
  );
  // A newer Kobble: Upgrade where updates do not come by themselves; the
  // upgrade while it runs or when it stopped; its pull request while open.
  const newer = (release: Partial<UpdatesView["release"]>, byItself = false) =>
    updateRow({
      ...quiet,
      byItself,
      release: {
        newest: "0.12.0",
        pullRequest: null,
        upgrading: null,
        problem: null,
        unreleased: 0,
        ...release,
      },
    });
  const stopped = (why: "checks" | "connection" | "other", what: string) => ({
    problem: { why, what, full: what },
  });
  assert.deepEqual(newer({}), {
    tone: "release",
    title: "Kobble 0.12.0 is out",
    text: "Upgrade it as a pull request",
  });
  assert.equal(newer({}, true), null);
  assert.deepEqual(newer({ upgrading: "install" }, true), {
    tone: "busy",
    title: "Upgrading Kobble to 0.12.0",
    text: "Installing the new Kobble…",
  });
  assert.deepEqual(newer(stopped("other", "push refused"), true), {
    tone: "blocked",
    title: "Kobble 0.12.0: upgrade stopped",
    text: "push refused",
  });
  assert.equal(
    newer(stopped("checks", "server: npm run verify"), true)?.text,
    "The check server: npm run verify failed",
  );
  assert.equal(
    newer(stopped("connection", ""), true)?.text,
    "The connection to GitHub dropped, or GitHub did not answer",
  );
  const pullRequest = (state: "OPEN" | "MERGED" | "CLOSED") => ({
    pullRequest: { number: 61, url: "u", state },
  });
  assert.deepEqual(newer(pullRequest("OPEN"), true), {
    tone: "release",
    title: "Kobble 0.12.0 is out",
    text: "Its pull request #61 waits to be merged",
  });
  assert.equal(newer(pullRequest("MERGED")), null);
  assert.equal(newer(pullRequest("CLOSED")), null);
  const now = Date.parse("2026-11-19T10:05:00Z");
  const updated = {
    ...quiet,
    lastUpdate: { at: "2026-11-19T10:00:00Z", count: 1 },
  };
  assert.equal(updateRow(updated, now)?.title, "Updated");
  assert.equal(updateRow(updated, now + 10 * 60_000), null);
});
