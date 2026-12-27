// What waits for a person, what Sieve would do, and a new report kept on a
// ticket that is there.

import assert from "node:assert/strict";
import { test } from "node:test";

import { editTicket } from "../src/extensions/signals/arrange.ts";
import { signalsOffer } from "../src/extensions/signals/offer.ts";
import { listTickets } from "../src/extensions/signals/sieve-read.ts";
import { putAway, writeTicket } from "../src/extensions/signals/sieve-write.ts";
import { waitingCount } from "../src/extensions/signals/sorter-helpers.ts";
import { setup } from "./sieve-fixture.ts";

const TICKET = {
  title: "The basket is empty later",
  text: "What is put in the basket should still be there on return.",
  group: "Basket",
  type: "bug" as const,
  way: "easy" as const,
  signals: ["S-0002"],
};
const WOULD = "Keep the basket until it is ordered or emptied.";

test("what waits is the open tickets, not the signals Sieve has not sorted", () => {
  const { deps, store } = setup();
  assert.equal(waitingCount(store), 0);
  writeTicket(deps, {
    ...TICKET,
    would: WOULD,
    signals: ["S-0002", "S-0003"],
  });
  assert.equal(waitingCount(store), 1);
});

test("a signal put away is no ticket", () => {
  const { deps, store } = setup();
  putAway(deps, ["S-0003"], "Fixed already.");
  assert.equal(waitingCount(store), 0);
});

test("a ticket that can be handed off says what Sieve would do", () => {
  const { deps, store } = setup();
  assert.throws(() => writeTicket(deps, TICKET), /what you would do/);
  writeTicket(deps, { ...TICKET, would: WOULD });
  assert.equal(store.sorting().groups[0]?.would, WOULD);
  // New words need it said again.
  assert.throws(
    () => writeTicket(deps, { ticket: "G-1", text: "Other words." }),
    /what you would do/,
  );
});

test("a ticket to explore has none", () => {
  const { deps, store } = setup();
  writeTicket(deps, { ...TICKET, would: WOULD });
  writeTicket(deps, { ticket: "G-1", way: "open", question: "Which way?" });
  assert.equal(store.sorting().groups[0]?.would, undefined);
});

test("a ticket from before is marked until Sieve says it, and a person's new words drop it", () => {
  const { deps, store } = setup();
  writeTicket(deps, { ...TICKET, would: WOULD });
  assert.doesNotMatch(listTickets(deps), /does not say yet/);
  editTicket(store, "G-1", { title: "The basket should stay" });
  assert.equal(store.sorting().groups[0]?.would, undefined);
  assert.match(listTickets(deps), /does not say yet/);
});

test("a new report on a ticket is counted there and does not wait", () => {
  const { deps, store } = setup();
  writeTicket(deps, { ...TICKET, would: WOULD });
  const signals = signalsOffer(
    () => store,
    () => null,
  );
  const before = signals.waiting();
  const report = {
    type: "bug" as const,
    source: "errors" as const,
    sourceId: "retrospective:basket",
    customer: null,
    persona: null,
    at: "2026-12-01T09:00:00.000Z",
    text: "Seen again on card #8",
    status: "new" as const,
    to: null,
  };
  const added = signals.addToTicket("G-1", report);
  assert.ok(added);
  assert.equal(signals.waiting(), before);
  assert.deepEqual(signals.tickets()[0]?.signals, ["S-0002", added.id]);
  assert.equal(signals.addToTicket("G-9", report), null);
});
