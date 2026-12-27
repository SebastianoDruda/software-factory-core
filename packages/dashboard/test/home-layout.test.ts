import assert from "node:assert/strict";
import { test } from "node:test";

import type { AddOnView } from "../src/api/client.ts";
import {
  add,
  hide,
  layoutFrom,
  moveOnto,
  nudge,
  offeredOf,
  setHalf,
  shownOf,
  START,
} from "../src/lib/home-layout.ts";

function addOn(id: string, blocks: string[], on = true): AddOnView {
  return {
    id,
    name: id,
    about: "",
    builtIn: true,
    on,
    tracker: false,
    always: false,
    needs: [],
    slots: [],
    brings: { pages: [], blocks, kobolds: [], stages: [] },
    screens: { pages: [], blocks: [], stages: [] },
    settings: [],
  };
}

const addOns = [
  addOn("factory", ["waiting", "factory", "loop"]),
  addOn("explorations", ["exploring"]),
  addOn("signals", ["signals"], false),
];
const offered = offeredOf(addOns);

test("only the core's blocks and those of installed extensions are offered", () => {
  assert.deepEqual(
    [...offered].sort((a, b) => a.localeCompare(b)),
    ["exploring", "factory", "loop", "system", "waiting"],
  );
});

test("nobody arranged Home: what waits and what is explored side by side, then the week", () => {
  const layout = layoutFrom(null, addOns);
  assert.deepEqual(shownOf(layout, offered), [
    "waiting",
    "exploring",
    "factory",
  ]);
  assert.ok(layout.half.includes("waiting"));
  assert.ok(layout.half.includes("exploring"));
  assert.ok(!layout.half.includes("factory"));
  assert.ok(!layout.half.includes("signals"));
});

test("a file kept before widths keeps its order and what it hid, each block in its usual width", () => {
  const kept = {
    order: ["status", "loop", "waiting", "reviews"],
    hidden: ["reviews"],
  };
  const layout = layoutFrom(kept, addOns);
  assert.deepEqual(layout.order.slice(0, 4), kept.order);
  assert.deepEqual(
    shownOf(layout, offered),
    ["loop", "waiting"],
    "new blocks are off Home; blocks that left are not shown",
  );
  assert.ok(layout.half.includes("waiting"));
  assert.ok(!layout.half.includes("loop"));
});

test("a block an extension brings later is off Home, at the end, until it is added", () => {
  const kept = { order: ["loop", "waiting"], hidden: [], half: ["loop"] };
  const layout = layoutFrom(kept, [...addOns, addOn("standup", ["standup"])]);
  assert.equal(layout.order.at(-1), "standup");
  assert.ok(layout.hidden.includes("standup"));
  assert.ok(layout.half.includes("loop"), "the team's widths are kept");
  assert.ok(!layout.half.includes("standup"), "a team's own block is full");
});

test("a removed extension's block leaves Home and returns in its place", () => {
  const kept = { order: ["waiting", "signals", "loop"], hidden: [] };
  const layout = layoutFrom(kept, addOns);
  assert.deepEqual(shownOf(layout, offered).slice(0, 2), ["waiting", "loop"]);
  const back = offeredOf(addOns.map((one) => ({ ...one, on: true })));
  assert.deepEqual(shownOf(layout, back).slice(0, 3), [
    "waiting",
    "signals",
    "loop",
  ]);
});

test("a block dropped on another takes its place; on itself nothing moves", () => {
  assert.deepEqual(moveOnto(["a", "b", "c"], "c", "a"), ["c", "a", "b"]);
  assert.deepEqual(moveOnto(["a", "b", "c"], "a", "c"), ["b", "c", "a"]);
  assert.deepEqual(moveOnto(["a", "b", "c"], "b", "b"), ["a", "b", "c"]);
});

test("moving a block up or down swaps it with the next one shown, not a hidden one", () => {
  const layout = layoutFrom(
    { order: ["waiting", "loop", "factory"], hidden: ["loop"] },
    addOns,
  );
  assert.deepEqual(nudge(layout, "waiting", 1, offered).order.slice(0, 3), [
    "factory",
    "loop",
    "waiting",
  ]);
  assert.equal(nudge(layout, "waiting", -1, offered), layout);
});

test("taken off, a block keeps its place; added, it goes to the end of Home", () => {
  const layout = hide(START, "waiting");
  assert.deepEqual(layout.order, START.order);
  assert.deepEqual(shownOf(layout, offered), ["exploring", "factory"]);
  assert.equal(hide(layout, "waiting"), layout, "hiding twice changes nothing");
  assert.deepEqual(shownOf(add(layout, "waiting", offered), offered), [
    "exploring",
    "factory",
    "waiting",
  ]);
  const empty = { order: ["loop"], hidden: ["loop"], half: [] };
  assert.deepEqual(shownOf(add(empty, "loop", offered), offered), ["loop"]);
});

test("a block is made half or full", () => {
  const half = setHalf(START, "factory", true);
  assert.ok(half.half.includes("factory"));
  assert.ok(!setHalf(half, "factory", false).half.includes("factory"));
});
