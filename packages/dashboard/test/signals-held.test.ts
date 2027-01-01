import assert from "node:assert/strict";
import { test } from "node:test";

import type { QueryClient } from "@tanstack/react-query";
import { createElement, type FunctionComponent } from "react";

import { act, fireEvent, load, screen, shown, vite } from "./mounted.ts";

// A ticket whose card waits in Backlog for Kobble says so on the Signals
// page, and nowhere that Bolt has it.

const group = {
  id: "G-1",
  title: "A command is refused",
  why: "Clear what to do.",
  detail: "",
  signals: [],
  type: "bug",
  card: null,
  proposals: [],
  fresh: [],
  again: null,
};

async function inRouter(
  component: FunctionComponent<Record<string, unknown>>,
  props: Record<string, unknown>,
) {
  const { MemoryRouter } = await vite.ssrLoadModule("react-router");
  await shown(
    MemoryRouter as FunctionComponent<Record<string, unknown>>,
    () => ({ children: createElement(component, props) }),
  );
}

const row = async (held: string | null) => {
  // First, so the row's links meet the same router as the one around them.
  await vite.ssrLoadModule("react-router");
  await inRouter(
    await load("/src/extensions/signals/thing-row.tsx", "ThingRow"),
    {
      group,
      signals: [],
      working: null,
      around: { onPlaceBefore: () => null, onStep: () => null },
      asked: false,
      withBolt: { held, takeBack: null },
      onShown: () => null,
      onSaid: () => null,
    },
  );
  const folded = document.body.textContent;
  act(() => {
    fireEvent.click(screen.getByRole("button", { expanded: false }));
  });
  return { folded, opened: screen.getByRole("status").textContent };
};

test("a held ticket's row says Backlog and why, folded and opened", async () => {
  const { folded, opened } = await row("#925");
  assert.match(folded, /Waits in Backlog: only Kobble can fix it/);
  assert.doesNotMatch(folded, /Bolt/);
  assert.equal(
    opened,
    "#925 waits in Backlog: only Kobble can fix it. You find it under Stuck on the Factory page.",
  );
});

test("an ordinary one is still with Bolt", async () => {
  const { folded, opened } = await row(null);
  assert.match(folded, /With Bolt/);
  assert.match(opened, /Bolt has it now/);
});

const went = (held: boolean) => ({
  did: "card",
  id: "#925",
  title: held ? "Held bug" : "Ordinary bug",
  at: held ? "a" : "b",
  auto: "",
  column: null,
  takeBack: false,
  back: false,
  ...(held && { held }),
});

test("a held bug that went by itself is not in the With Bolt list", async () => {
  await inRouter(
    await load("/src/extensions/signals/waiting-lists.tsx", "WithBoltList"),
    { done: [went(true), went(false)], arrange: {} },
  );
  assert.equal(screen.getByRole("list").children.length, 1);
  assert.match(document.body.textContent, /Ordinary bug/);
});

test("its line under Passed on and finished says why it waits", async () => {
  await inRouter(
    await load("/src/extensions/signals/finished.tsx", "Finished"),
    { sorting: { done: [went(true)], putAway: [] }, arrange: {} },
  );
  act(() => {
    fireEvent.click(screen.getByRole("button", { name: /Passed on/ }));
  });
  assert.equal(
    screen.getByRole("link").textContent,
    "#925 waits in Backlog: only Kobble can fix it",
  );
});

test("a held card that moves on the board has Signals read again", async () => {
  const { useHeldMoves } = (await vite.ssrLoadModule(
    "/src/extensions/signals/use-held-moves.ts",
  )) as { useHeldMoves: (done: unknown[]) => void };
  const { queryClient, STATE_KEY } = (await vite.ssrLoadModule(
    "/src/api/query.ts",
  )) as { queryClient: QueryClient; STATE_KEY: readonly string[] };
  const board = (stage: string) => ({
    mode: "factory",
    work: { cards: [{ number: 925, stage }] },
  });
  queryClient.setQueryData(STATE_KEY, board("backlog"));
  const signals = ["/api/kobble/signals"];
  queryClient.setQueryData(signals, {});
  const done = [went(true)];
  await shown(
    () => {
      useHeldMoves(done);
      return null;
    },
    () => ({}),
  );
  queryClient.setQueryData(signals, {});
  assert.equal(queryClient.getQueryState(signals)?.isInvalidated, false);
  await act(async () => {
    queryClient.setQueryData(STATE_KEY, board("todo"));
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
  assert.equal(queryClient.getQueryState(signals)?.isInvalidated, true);
  queryClient.clear();
});
