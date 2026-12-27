import assert from "node:assert/strict";
import { test } from "node:test";

import type { HandOffState, KobbleStore } from "@software-factory/core";

import {
  HandOffs,
  recorded,
  withHandOff,
} from "../src/extensions/explorations/handing-off.ts";
import { sending } from "../src/extensions/explorations/send-off.ts";

// Doodle's `send` answers while the hand-off runs on; the card in the chat
// follows it (handOff on the exploration), also after a restart.

function records(more: Record<string, unknown> = {}) {
  let exploration = {
    id: "X-1",
    status: "exploring",
    title: "Euros",
    work: null,
    ...more,
  } as Record<string, unknown>;
  const store = {
    get: () => exploration,
    put: (_kind: string, next: Record<string, unknown>) => {
      exploration = next;
      return next;
    },
    board: () => ({ things: [], links: [] }),
  } as unknown as KobbleStore;
  return {
    store: () => store,
    now: () => exploration,
    set: (patch: Record<string, unknown>) => {
      exploration = { ...exploration, ...patch };
    },
  };
}

// A hand-off that lasts until the test lets it go.
function held(records_: ReturnType<typeof records>) {
  const gate: {
    resolve: (made: HandOffState) => void;
    reject: (error: Error) => void;
  } = { resolve: () => undefined, reject: () => undefined };
  const made = new Promise<HandOffState>((resolve, reject) => {
    gate.resolve = resolve;
    gate.reject = reject;
  });
  const handOffs = new HandOffs(() => undefined);
  let started = 0;
  const handOffNow = (id: string) =>
    handOffs.run(id, () => {
      started++;
      return recorded(
        { store: records_.store, id, split: false, changed: () => undefined },
        () => made,
        (made) => Promise.resolve(made),
      );
    });
  const send = sending(
    records_.store,
    handOffs,
    handOffNow as never,
    () => [],
    20,
  );
  return { gate, handOffs, send, started: () => started };
}

const settled = () => new Promise((resolve) => setTimeout(resolve, 10));

test("send answers while the hand-off runs, with the card's number once known, and a second send says where it is", async () => {
  const at = records();
  const { gate, handOffs, send, started } = held(at);
  // The card is made a moment in.
  setTimeout(() => {
    at.set({ partCards: [724] });
  }, 5);
  const said = await send.off("X-1", false);
  assert.match(said, /On its way to Bolt as #724\./);
  assert.match(said, /nothing about whether it worked/);
  assert.deepEqual(at.now()["handOff"], { state: "sending" });
  assert.match(await send.off("X-1", false), /on its way to Bolt already/);
  assert.equal(started(), 1);

  const page = withHandOff(at.now() as never, handOffs.has("X-1"));
  assert.deepEqual(page.handOff, { state: "sending", card: 724 });

  at.set({ status: "handed-off", work: 724 });
  gate.resolve({ state: "done", card: 724 });
  await settled();
  assert.deepEqual(at.now()["handOff"], { state: "done", card: 724 });
  assert.match(await send.off("X-1", false), /handed off already as #724/);
});

test("a hand-off that fails says why on its card, and can be sent again", async () => {
  const at = records();
  const { gate, send, started } = held(at);
  await send.off("X-1", false);
  gate.reject(new Error("GitHub did not answer."));
  await settled();
  assert.deepEqual(at.now()["handOff"], {
    state: "failed",
    why: "GitHub did not answer.",
  });
  await send.off("X-1", false);
  assert.equal(started(), 2);
});

test("a hand-off cut off by a restart shows as failed, or done when its exploration was closed", () => {
  const sendingState = { state: "sending" as const };
  const cut = records({ handOff: sendingState }).now() as never;
  assert.equal(withHandOff(cut, false).handOff?.state, "failed");
  assert.match(withHandOff(cut, false).handOff?.why ?? "", /restarted/);
  const closed = records({
    handOff: sendingState,
    status: "handed-off",
    work: 7,
  }).now() as never;
  assert.deepEqual(withHandOff(closed, false).handOff, {
    state: "done",
    card: 7,
  });
});
