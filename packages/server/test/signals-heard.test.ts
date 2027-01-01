import assert from "node:assert/strict";
import { test } from "node:test";

import type { KobbleStore } from "@software-factory/core";

import { signalsView } from "../src/extensions/signals/views.ts";

// The Signals page says what it is for only while nothing ever came in: a
// signal handled long ago, or something put in, counts.

const view = (signals: object[], interviews: object[] = []) =>
  signalsView(
    {
      all: () => signals,
      sorting: () => ({ sorted: [], groups: [], done: [] }),
    } as unknown as KobbleStore,
    { connected: false, address: null, last: null, next: null, problem: null },
    {
      personas: [],
      tests: [],
      column: () => null,
      started: () => false,
      stillHeld: () => false,
      sorting: {
        sorting: false,
        at: null,
        groups: [],
        working: [],
        done: [],
        unsorted: [],
        problem: null,
      } as never,
      interviews: interviews as never,
    },
  );

test("nothing ever came in", () => {
  assert.equal(view([]).heard, false);
});

test("a signal already handled, or something put in, was heard", () => {
  const dismissed = view([
    { id: "S-0001", status: "dismissed", at: "2026-01-01T00:00:00.000Z" },
  ]);
  assert.deepEqual([dismissed.signals.length, dismissed.heard], [0, true]);
  assert.equal(view([], [{ id: "I-0001", state: "read" }]).heard, true);
});
