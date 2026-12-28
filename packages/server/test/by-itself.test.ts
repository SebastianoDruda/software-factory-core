import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { mayGo } from "../src/extensions/signals/by-itself.ts";
import { bugsGoByThemselves } from "../src/extensions/signals/by-itself-setting.ts";
import { tryOutRoutes } from "../src/extensions/signals/try-out-routes.ts";
import type { Host } from "../src/plugs/extension.ts";
import { bugStage, clearBug, over, PLAN } from "./by-itself-stage.ts";
import { tryOutOf } from "./try-out-fixture.ts";

// Where somebody switched it on, a clear bug is tried out, planned and handed
// off with nobody pressing. Everything else still waits for a person.

test("off until somebody switches it on: nothing is tried, planned or moved", async () => {
  const { byItself, tries, factory, did, runs } = bugStage();
  assert.equal(bugsGoByThemselves(factory), false);
  byItself.look();
  await over(byItself, tries);
  assert.deepEqual([did, runs.length], [[], 0]);
  assert.deepEqual(byItself.view(), { on: false, planning: null });
});

test("switched on, a bug Sieve saw is planned and handed off, its plan on the card before Bolt can take it", async () => {
  const stage = bugStage();
  const { byItself, tries, sorter, store, did, comments, runs } = stage;
  byItself.switch(true);
  await over(byItself, tries);
  assert.deepEqual(did, ["comment 41", "move 41 todo", "label 41 auto-fix"]);
  assert.match(comments[0] ?? "", /What Sieve saw when it tried it out/);
  assert.match(comments[0] ?? "", /Nobody has agreed to this plan/);
  assert.ok(comments[0]?.includes(PLAN));
  assert.equal(store.sorting().groups.length, 0);
  const [done] = sorter.view().done;
  assert.equal(done?.auto, "shop/BLUEPRINT.md");
  assert.equal(done.takeBack, true);
  assert.deepEqual(
    runs.map((one) => one.agent),
    ["sorter", "explorer"],
  );
  const planner = runs[1];
  assert.equal(planner?.readOnly, true);
  // What people said never reaches a plan that goes on the board.
  const words = store.get("signals", "S-0002")?.text ?? "";
  assert.ok(words.length > 0);
  assert.ok(!planner.prompt.includes(words));
});

test("the planner has the team's own pages for Doodle", async () => {
  const { byItself, tries, factory, runs } = bugStage();
  mkdirSync(join(factory, "doodle", "docs"), { recursive: true });
  writeFileSync(
    join(factory, "doodle", "docs", "our-way.md"),
    "Never a new library.",
  );
  byItself.switch(true);
  await over(byItself, tries);
  assert.match(String(runs[1]?.instructions), /Never a new library\./);
});

test("a question only the team can decide keeps the bug, and it is not planned again", async () => {
  const ask = "Keep a basket for a day, or until it is paid?";
  const { byItself, tries, thing, did, runs } = bugStage({
    plan: JSON.stringify({ ask }),
  });
  byItself.switch(true);
  await over(byItself, tries);
  byItself.look();
  await over(byItself, tries);
  assert.deepEqual(thing()?.held, { why: "asks", ask });
  assert.deepEqual([did, runs.length], [[], 2]);
});

test("a plan that cannot be read is said on the ticket, and nothing goes", async () => {
  const { byItself, tries, sorter, did, runs } = bugStage({ plan: "Hm." });
  byItself.switch(true);
  await over(byItself, tries);
  assert.match(sorter.view().groups[0]?.failed ?? "", /could not be planned/);
  assert.deepEqual([did, runs.length], [[], 2]);
});

test("a bug Sieve did not see waits for a person", async () => {
  const { byItself, tries, did, runs } = bugStage({
    tried: JSON.stringify({ result: "not-seen", tried: ["Reloaded"] }),
  });
  byItself.switch(true);
  await over(byItself, tries);
  assert.deepEqual([did, runs.length], [[], 1]);
});

test("only a clear bug nobody had a hand in may go", () => {
  assert.equal(mayGo(clearBug()), true);
  const ticket = clearBug().ticket;
  assert.ok(ticket);
  for (const patch of [
    { way: "easy" as const },
    { way: "open" as const },
    { type: "wish" as const },
    { moved: true },
    { takenBack: true },
    { held: { why: "stopped" as const } },
    { signals: [] },
    { ticket: { ...ticket, theirs: true } },
    { ticket: { ...ticket, borrowed: true } },
    { ticket: { ...ticket, number: null } },
    { tryOut: tryOutOf("not-seen") },
  ])
    assert.equal(mayGo(clearBug(patch)), false, JSON.stringify(patch));
});

test("switched off while the fix is planned, the bug stays", async () => {
  const { byItself, tries, thing, did } = bugStage({
    planning: (stage) => {
      stage.byItself.switch(false);
    },
  });
  byItself.switch(true);
  await over(byItself, tries);
  assert.equal(thing()?.held, undefined);
  assert.deepEqual(did, []);
});

test("changed by a person while it is planned, the bug stays", async () => {
  const { byItself, tries, did } = bugStage({
    planning: ({ store }) => {
      const sorting = store.sorting();
      store.saveSorting({
        ...sorting,
        groups: sorting.groups.map((one) => ({ ...one, moved: true })),
      });
    },
  });
  byItself.switch(true);
  await over(byItself, tries);
  assert.deepEqual(did, []);
});

test("a try-out somebody stops is not started again", async () => {
  const { byItself, tries, thing, did, runs, store } = bugStage({
    trying: async (stage) => {
      const host = { store: () => store, changed: () => undefined };
      const routes = tryOutRoutes(
        host as unknown as Host,
        stage.tries,
        stage.byItself,
      );
      await routes["POST /api/kobble/signals/group/tryout/stop"]?.(
        { group: "G-1" },
        new URL("http://localhost"),
      );
    },
  });
  byItself.switch(true);
  await over(byItself, tries);
  assert.deepEqual(thing()?.held, { why: "stopped" });
  assert.equal(thing()?.tryOut, null);
  assert.deepEqual([did, runs.length], [[], 1]);
});
