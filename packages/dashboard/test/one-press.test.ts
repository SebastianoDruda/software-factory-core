import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";

import { createElement, type FunctionComponent, useState } from "react";

import { act, fireEvent, load, screen, shown, vite } from "./mounted.ts";

// A double click acts on one row: Take back and Put back remove their row at
// once, the next one moves up under the pointer, and the second click must not
// act on it. The list here answers at once, and the clock is the test's own.

let clock = 0;
beforeEach(() => {
  mock.timers.reset();
  clock += 100_000;
  mock.timers.enable({ apis: ["Date"], now: clock });
});

const later = (ms: number) => {
  mock.timers.tick(ms);
};

// Presses the first button of this name, as a mouse does at this height; the
// keyboard's press has no spot and no click count.
function press(name: string | RegExp, y = 100, detail = 1) {
  act(() => {
    fireEvent.click(screen.getAllByRole("button", { name })[0]!, {
      clientX: detail ? 500 : 0,
      clientY: detail ? y : 0,
      detail,
    });
  });
}

type Row = { id: string; did: "card" | "dismissed"; title: string };
const rows = (did: Row["did"]): Row[] =>
  ["a", "b", "c"].map((id) => ({ id, did, title: `Ticket ${id}` }));

// The list, shorter by the ticket the moment it is taken or put back.
async function list(
  component: FunctionComponent<Record<string, unknown>>,
  all: Row[],
  props: (done: unknown[]) => Record<string, unknown>,
) {
  const acted: string[] = [];
  const List = () => {
    const [left, setLeft] = useState(all);
    const gone = (at: string) => {
      acted.push(at);
      setLeft((now) => now.filter((one) => one.id !== at));
    };
    const done = left.map((one) => ({
      did: one.did,
      id: one.did === "card" ? `#${one.id}` : null,
      at: one.id,
      title: one.title,
      auto: "",
      column: null,
      takeBack: one.did === "card",
      back: one.did === "dismissed",
    }));
    return createElement(component, {
      ...props(done),
      arrange: { takeBack: gone, putBack: gone },
    });
  };
  const { MemoryRouter } = await vite.ssrLoadModule("react-router");
  await shown(
    MemoryRouter as FunctionComponent<Record<string, unknown>>,
    () => ({
      children: createElement(List),
    }),
  );
  return acted;
}

const withBolt = async () =>
  list(
    await load("/src/extensions/signals/waiting-lists.tsx", "WithBoltList"),
    rows("card"),
    (done) => ({ done }),
  );

test("a second click at the same spot takes no other ticket back", async () => {
  const acted = await withBolt();
  press("Take back");
  later(200);
  press("Take back");
  // Nor a third one.
  later(200);
  press("Take back");
  assert.deepEqual(acted, ["a"]);
  later(600);
  press("Take back");
  assert.deepEqual(acted, ["a", "b"]);
});

test("another ticket pressed quickly at another spot is taken back", async () => {
  const acted = await withBolt();
  press("Take back", 100);
  later(100);
  press("Take back", 160);
  assert.deepEqual(acted, ["a", "b"]);
});

test("Take back from the keyboard works as before", async () => {
  const acted = await withBolt();
  press("Take back", 0, 0);
  press("Take back", 0, 0);
  assert.deepEqual(acted, ["a", "b"]);
});

for (const [name, did] of [
  ["Take back", "card"],
  ["Put back", "dismissed"],
] as const)
  test(`a double click on ${name} under finished takes one ticket`, async () => {
    const acted = await list(
      await load("/src/extensions/signals/finished.tsx", "Finished"),
      rows(did),
      (done) => ({ sorting: { done, putAway: [] } }),
    );
    press(/Passed on/);
    later(600);
    press(name);
    later(200);
    press(name);
    assert.equal(acted.length, 1);
  });

// Taking back the only ticket with Bolt moves a ticket's Fix button under the
// pointer: the second click must not hand it straight back.
test("a double click on Take back does not press the Fix that moves up", async () => {
  const MainButton = await load(
    "/src/extensions/signals/main-button.tsx",
    "MainButton",
  );
  const { onePress } = (await vite.ssrLoadModule(
    "/src/extensions/signals/one-press.ts",
  )) as { onePress: (row: string, run: () => unknown) => () => unknown };
  const acted: string[] = [];
  const List = () => {
    const [taken, setTaken] = useState(false);
    if (!taken)
      return createElement("button", {
        onClick: onePress("a", () => {
          setTaken(true);
        }),
        children: "Take back",
      });
    return createElement(MainButton, {
      group: { id: "G-1", type: "bug", card: null },
      doing: null,
      disabled: false,
      act: (route: string) => acted.push(route),
    });
  };
  await shown(List, () => ({}));
  press("Take back");
  later(200);
  press(/Let Bolt fix it/);
  assert.deepEqual(acted, []);
  later(600);
  press(/Let Bolt fix it/);
  assert.deepEqual(acted, ["handoff"]);
});
