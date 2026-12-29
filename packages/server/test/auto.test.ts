import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";

import { answerLearned, learn } from "../src/extensions/signals/learn.ts";
import {
  answerPlan,
  backToAnswer,
  dropPlan,
  restorePlan,
} from "../src/extensions/signals/plans.ts";
import { mayGo } from "../src/extensions/signals/rules.ts";
import {
  autoStage,
  BUG,
  clearBug,
  over,
  type Stage,
  WISH,
  wish,
} from "./auto-stage.ts";
import { tryOutOf } from "./try-out-fixture.ts";

// Signals sort and plan themselves (decision 1279). What may go to Bolt without
// anybody pressing is decided in code.

const MINUTE = 60_000;

// The clock and the timers are the test's.
const clock = (t: TestContext) => {
  t.mock.timers.enable({ apis: ["Date", "setInterval"], now: 1_000_000 });
  return async (stage: Stage, minutes: number) => {
    for (let at = 0; at < minutes * 4; at++) t.mock.timers.tick(MINUTE / 4);
    await over(stage);
  };
};

const signal = (stage: Stage, id: string) => {
  const like = stage.store.get("signals", "S-0002");
  assert.ok(like);
  return stage.store.put("signals", { ...like, id });
};

const sieveRounds = (stage: Stage) =>
  stage.runs.filter((one) => one.prompt.startsWith("Go through what waits"))
    .length;

test("ten minutes after the last new signal Sieve sorts, and a new one starts the wait again", async (t) => {
  const after = clock(t);
  const stage = autoStage({ groups: [] });
  signal(stage, "S-0100");
  stage.auto.start();
  await after(stage, 9);
  signal(stage, "S-0101");
  await after(stage, 9);
  assert.equal(sieveRounds(stage), 0);
  assert.ok(stage.auto.view().startsAt);
  await after(stage, 2);
  assert.equal(sieveRounds(stage), 1);
  // What it could not place is not sorted again and again.
  await after(stage, 30);
  assert.equal(sieveRounds(stage), 1);
  stage.auto.close();
});

test("with Sort and plan off nothing starts by itself, and the second switch cannot be used", async (t) => {
  const after = clock(t);
  const stage = autoStage({
    groups: [clearBug(), wish("G-2")],
    plans: [BUG, WISH],
  });
  stage.auto.switch({ sortAndPlan: false, fixBugs: true });
  signal(stage, "S-0100");
  stage.auto.start();
  await after(stage, 30);
  assert.deepEqual([stage.runs.length, stage.did], [0, []]);
  assert.equal(stage.auto.view().fixBugs, false);
  // Start now does it all once.
  stage.auto.startNow();
  await over(stage);
  assert.equal(sieveRounds(stage), 1);
  assert.equal(stage.thing("G-2")?.plan?.state, "planned");
  assert.deepEqual(stage.did, []);
  stage.auto.close();
});

test("a clear bug Sieve saw is planned in the bug's template and waits for a tap", async (t) => {
  clock(t);
  const stage = autoStage();
  stage.auto.start();
  await over(stage);
  assert.equal(stage.thing()?.tryOut?.state, "seen");
  assert.deepEqual(
    stage.thing()?.plan?.parts.map((one) => one.part),
    ["wrong", "why", "fix", "elsewhere", "proof"],
  );
  assert.deepEqual(stage.did, []);
  const [planner] = stage.planning();
  assert.equal(planner?.readOnly, true);
  // What people said never reaches a plan that goes on the board.
  const words = stage.store.get("signals", "S-0002")?.text ?? "";
  assert.ok(words && !planner.prompt.includes(words));
  stage.auto.close();
});

test("switched on, it goes to Bolt with the plan on the card before Bolt can take it", async (t) => {
  clock(t);
  const stage = autoStage();
  stage.auto.switch({ sortAndPlan: true, fixBugs: true });
  stage.auto.start();
  await over(stage);
  assert.deepEqual(stage.did, [
    "comment 41",
    "move 41 todo",
    "label 41 auto-fix",
  ]);
  assert.match(stage.comments[0] ?? "", /Nobody has agreed to this plan/);
  assert.match(stage.comments[0] ?? "", /#### The fix/);
  assert.match(stage.comments[0] ?? "", /What Sieve saw/);
  const [done] = stage.sorter.view().done;
  assert.equal(done?.auto, "shop/BLUEPRINT.md");
  assert.equal(done.takeBack, true);
  stage.auto.close();
});

test("a bug Sieve did not see waits, with no plan", async (t) => {
  clock(t);
  const stage = autoStage({
    tried: JSON.stringify({ result: "not-seen", tried: ["Reloaded"] }),
  });
  stage.auto.switch({ sortAndPlan: true, fixBugs: true });
  stage.auto.start();
  await over(stage);
  assert.deepEqual([stage.did, stage.planning().length], [[], 0]);
  stage.auto.close();
});

test("only a clear bug nobody had a hand in may go", () => {
  const ticket = clearBug().ticket;
  assert.ok(ticket);
  const seen = { ...tryOutOf("not-seen"), state: "seen" as const };
  const good = clearBug({ tryOut: seen });
  const plan = {
    state: "planned" as const,
    kind: "bug" as const,
    at: "2026-12-01T10:00:00.000Z",
    of: "",
    lines: [],
    parts: [],
    answers: [],
  };
  assert.equal(mayGo({ ...good, plan }, false), false, "a stale plan");
  for (const [name, bad] of Object.entries({
    easy: { way: "easy" as const },
    wish: { type: "wish" as const },
    moved: { moved: true },
    takenBack: { takenBack: true },
    held: { held: true },
    theirs: { ticket: { ...ticket, theirs: true } },
    borrowed: { ticket: { ...ticket, borrowed: true } },
    unwritten: { ticket: { ...ticket, number: null } },
    notSeen: { tryOut: tryOutOf("not-seen") },
    answered: {
      plan: {
        ...plan,
        answers: [
          {
            question: {
              ask: "?",
              answers: [{ label: "a" }, { label: "b" }],
            },
            answer: "a",
          },
        ],
      },
    },
  }))
    assert.equal(mayGo({ ...good, plan, ...bad }, false), false, name);
  assert.equal(mayGo({ ...good, plan }, true), false, "somebody's issue");
});

test("at most five planned wishes wait; the sixth is planned once one leaves", async (t) => {
  clock(t);
  const stage = autoStage({
    groups: [1, 2, 3, 4, 5, 6].map((n) => wish(`G-${String(n)}`)),
    plans: [WISH],
  });
  stage.auto.start();
  await over(stage);
  assert.equal(stage.planning().length, 5);
  assert.equal(stage.thing("G-6")?.plan, undefined);
  const sorting = stage.store.sorting();
  stage.store.saveSorting({
    ...sorting,
    groups: sorting.groups.filter((one) => one.id !== "G-1"),
  });
  stage.auto.look();
  await over(stage);
  assert.equal(stage.thing("G-6")?.plan?.state, "planned");
  stage.auto.close();
});

const QUESTION = {
  question: {
    ask: "Who should hear about it first?",
    answers: [
      {
        label: "The customer",
        next: {
          ask: "How late is late?",
          answers: [{ label: "One day" }, { label: "Any delay" }],
        },
      },
      { label: "The team first" },
    ],
  },
};

test("a question leads through taps, back to an earlier one, and own words, to a plan", async (t) => {
  clock(t);
  const stage = autoStage({ groups: [wish("G-1")], plans: [QUESTION, WISH] });
  stage.auto.start();
  await over(stage);
  assert.equal(stage.thing()?.plan?.state, "asking");
  // The follow-up is there at once, with no run.
  answerPlan(stage.store, "G-1", "The customer");
  assert.equal(stage.thing()?.plan?.question?.ask, "How late is late?");
  assert.equal(stage.planning().length, 1);
  backToAnswer(stage.store, "G-1", 0);
  assert.equal(stage.thing()?.plan?.question?.ask, QUESTION.question.ask);
  assert.deepEqual(stage.thing()?.plan?.answers, []);
  answerPlan(stage.store, "G-1", "Whoever ordered, by text message");
  stage.auto.answered();
  await over(stage);
  assert.equal(stage.thing()?.plan?.state, "planned");
  assert.match(stage.planning()[1]?.prompt ?? "", /by text message/);
  stage.auto.close();
});

test("more questions than four, or an open one, is explored instead", async (t) => {
  clock(t);
  const stage = autoStage({
    groups: [wish("G-1")],
    plans: [{ explore: "A page of its own, or in the order?" }],
  });
  stage.auto.start();
  await over(stage);
  assert.equal(stage.thing()?.way, "open");
  assert.equal(stage.thing()?.plan, undefined);
  stage.auto.close();
});

test("a plan that repeats what somebody said is asked for again, then refused", async (t) => {
  clock(t);
  const stage = autoStage({ groups: [] });
  const heard = stage.store.get("signals", "S-0003");
  assert.ok(heard);
  const said =
    "I keep dragging at the edge of that list and nothing at all happens to it";
  const repeating = {
    plan: { ...WISH.plan, lines: [said.split(" ").slice(0, 12).join(" ")] },
  };
  const again = autoStage({ groups: [wish("G-1")], plans: [repeating] });
  again.store.put("signals", {
    ...heard,
    source: "interview",
    text: said,
  });
  again.auto.start();
  await over(again);
  assert.equal(again.planning().length, 2);
  assert.equal(again.thing()?.plan, undefined);
  assert.match(again.sorter.view().groups[0]?.failed ?? "", /could not plan/);
  again.auto.close();
});

test("a dropped plan leaves the ticket, is not made again, and comes back", async (t) => {
  clock(t);
  const stage = autoStage({ groups: [wish("G-1")], plans: [WISH] });
  stage.auto.start();
  await over(stage);
  dropPlan(stage.store, "G-1");
  stage.auto.look();
  await over(stage);
  assert.equal(stage.thing()?.plan?.state, "dropped");
  assert.equal(stage.planning().length, 1);
  restorePlan(stage.store, "G-1");
  assert.equal(stage.thing()?.plan?.state, "planned");
  stage.auto.close();
});

test("a person who sends a planned wish off takes the plan along as it is", async (t) => {
  clock(t);
  const stage = autoStage({
    groups: [wish("G-1", { ticket: clearBug().ticket })],
    plans: [WISH],
  });
  stage.auto.start();
  await over(stage);
  await stage.sorter.handOff("G-1", stage.host.cards);
  assert.match(stage.comments[0] ?? "", /sent this on as it is/);
  assert.match(stage.comments[0] ?? "", /#### UI\/UX/);
  stage.auto.close();
});

test("Claude's usage limit stops everything, and it goes on after it resets", async (t) => {
  const after = clock(t);
  let limited = true;
  const stage = autoStage({
    groups: [],
    sieve: () =>
      limited
        ? {
            ok: false,
            text: "",
            error: "Claude AI usage limit reached|0000002400",
          }
        : { ok: true, text: "" },
  });
  signal(stage, "S-0100");
  stage.auto.start();
  await after(stage, 11);
  assert.ok(stage.auto.view().pausedUntil);
  await after(stage, 5);
  assert.equal(sieveRounds(stage), 1);
  limited = false;
  await after(stage, 30);
  assert.equal(stage.auto.view().pausedUntil, null);
  assert.equal(sieveRounds(stage), 2);
  stage.auto.close();
});

test("Stop holds until something new comes in", async (t) => {
  const after = clock(t);
  const stage = autoStage({ groups: [] });
  signal(stage, "S-0100");
  stage.auto.start();
  stage.auto.stop();
  await after(stage, 30);
  assert.equal(sieveRounds(stage), 0);
  signal(stage, "S-0101");
  await after(stage, 11);
  assert.equal(sieveRounds(stage), 1);
  stage.auto.close();
});

test("an issue another computer took is left to it", async (t) => {
  const after = clock(t);
  const stage = autoStage({ groups: [], theirs: [7] });
  stage.store.put("signals", {
    ...signal(stage, "S-0100"),
    source: "backlog",
    issue: { number: 7, title: "x", url: "https://example.com/7" },
  });
  stage.auto.start();
  await after(stage, 11);
  assert.equal(sieveRounds(stage), 0);
  assert.ok(!stage.sorter.view().unsorted.includes("S-0100"));
  stage.auto.close();
});

test("what Doodle learns is shown and can be taken back, and a different line is asked first", async () => {
  const project = mkdtempSync(join(tmpdir(), "learn-"));
  const factory = join(project, "factory");
  const page = join(factory, "memory", "taste", "look.md");
  mkdirSync(join(page, ".."), { recursive: true });
  writeFileSync(join(factory, "memory", "README.md"), "# Memory\n");
  writeFileSync(page, "# Look\n\n- Buttons are blue.\n");
  const { store } = autoStage({ groups: [] });
  const claude = {
    run: () => {
      writeFileSync(page, `${readFileSync(page, "utf8")}- Lists stay short.\n`);
      return Promise.resolve({
        ok: true,
        text: JSON.stringify({
          ask: "Blue or grey?",
          path: "factory/memory/taste/look.md",
          from: "- Buttons are blue.",
          to: "- Buttons are grey.",
        }),
      });
    },
  };
  await learn(
    claude,
    { project, factory, store },
    { what: "Dropped", why: "Too much" },
  );
  const [written, asked] = store.sorting().learned ?? [];
  assert.equal(written?.line, "- Lists stay short.");
  assert.equal(asked?.ask, "Blue or grey?");
  answerLearned(project, store, written.id, "forget");
  answerLearned(project, store, asked.id, "new");
  assert.equal(readFileSync(page, "utf8"), "# Look\n\n- Buttons are grey.\n");
  assert.deepEqual(store.sorting().learned, []);
});
