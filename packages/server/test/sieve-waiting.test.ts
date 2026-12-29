// What waits for a person, a new report kept on a ticket that is there, and a
// ticket that says only what should be true: how to solve it is Doodle's part.

import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { signalsOffer } from "../src/extensions/signals/offer.ts";
import { planTicket } from "../src/extensions/signals/plan-run.ts";
import { listTickets, read } from "../src/extensions/signals/sieve-read.ts";
import { Round } from "../src/extensions/signals/sieve-round.ts";
import { putAway, writeTicket } from "../src/extensions/signals/sieve-write.ts";
import { waitingCount } from "../src/extensions/signals/sorter-helpers.ts";
import { type Call, sieving } from "./pretend-sieve.ts";
import { setup } from "./sieve-fixture.ts";

const TICKET = {
  title: "The basket is empty later",
  text: "What is put in the basket should still be there on return.",
  group: "Basket",
  type: "bug" as const,
  way: "easy" as const,
  signals: ["S-0002"],
};

test("what waits is the open tickets, not the signals Sieve has not sorted", () => {
  const { deps, store } = setup();
  assert.equal(waitingCount(store), 0);
  writeTicket(deps, { ...TICKET, signals: ["S-0002", "S-0003"] });
  assert.equal(waitingCount(store), 1);
});

test("a signal put away is no ticket", () => {
  const { deps, store } = setup();
  putAway(deps, ["S-0003"], "Fixed already.");
  assert.equal(waitingCount(store), 0);
});

test("a clear or easy ticket needs only what should be true", () => {
  const { deps, store } = setup();
  writeTicket(deps, TICKET);
  writeTicket(deps, {
    ...TICKET,
    title: "The price lacks the delivery",
    text: "A price should include the delivery.",
    way: "clear",
    agreed: "#41",
    signals: ["S-0003"],
  });
  assert.deepEqual(
    store.sorting().groups.map((one) => one.way),
    ["easy", "clear"],
  );
});

test("a suggestion saved with a ticket before is ignored, also by Doodle", async () => {
  const { deps, store, factory } = setup();
  writeTicket(deps, TICKET);
  const file = join(factory, "kobble", "signals", ".sorting.json");
  const saved = JSON.parse(readFileSync(file, "utf8")) as {
    groups: Record<string, unknown>[];
  };
  const [first] = saved.groups;
  assert.ok(first);
  first["would"] = "Keep the basket until it is ordered.";
  writeFileSync(file, JSON.stringify(saved));

  const [group] = store.sorting().groups;
  assert.ok(group);
  assert.equal(group.title, TICKET.title);
  assert.doesNotMatch(
    [JSON.stringify(group), listTickets(deps), read(deps, "G-1")].join("\n"),
    /until it is ordered|what you would do/i,
  );

  const prompts: string[] = [];
  await planTicket(
    {
      run: (asked) => {
        prompts.push(asked.prompt);
        return Promise.resolve({
          ok: true,
          text: '{"explore": "Which way?"}',
        });
      },
    },
    {
      group,
      signals: [],
      others: [],
      project: factory,
      factory,
      session: () => "plan",
    },
  );
  assert.match(prompts[0] ?? "", /still be there on return/);
  assert.doesNotMatch(prompts[0] ?? "", /until it is ordered|Sieve would/);
});

test("a new report on a ticket is counted there and does not wait", () => {
  const { deps, store } = setup();
  writeTicket(deps, TICKET);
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

// A text Sieve failed on before, and a round over it.
function failedText(calls: Call[] | null) {
  const { deps, store } = setup();
  store.put("interviews", {
    id: "I-0001",
    at: "2026-12-01T09:00:00.000Z",
    title: "Chat at the counter",
    text: "The order history only shows last month.",
    medium: "text",
    file: null,
    state: "failed",
    problem: "Sieve could not go through them.",
    signals: [],
  });
  return { deps, store, ...sieving([calls]), round: new Round(store) };
}

const TAKE: Call = [
  "take_out_a_signal",
  {
    interview: "I-0001",
    quote: "only shows last month",
    meant: "The order history is cut short.",
    type: "bug",
  },
];

const stillFailed = {
  state: "failed",
  problem: "Sieve could not go through them.",
};

test("a later round lists a failed text for Sieve, and reads it", async () => {
  const { deps, store, claude, answers, round } = failedText([
    ["list_signals", {}],
    TAKE,
  ]);
  await round.run(claude, deps);
  assert.match(answers[0]?.[0] ?? "", /I-0001: Chat at the counter/);
  const text = store.get("interviews", "I-0001");
  assert.partialDeepStrictEqual(text, { state: "read", problem: null });
  assert.equal(text?.signals.length, 1);
});

test("a round that fails leaves the failed text as it was", async () => {
  const { deps, store, claude, round } = failedText(null);
  await assert.rejects(round.run(claude, deps), /could not go through/);
  assert.partialDeepStrictEqual(store.get("interviews", "I-0001"), stillFailed);
});

test("a stopped round leaves the failed text as it was", async () => {
  const { deps, store, claude, round } = failedText([]);
  await round.run(
    {
      run: async (asked) => {
        const result = await claude.run(asked);
        round.halt(claude);
        return result;
      },
    },
    deps,
  );
  assert.partialDeepStrictEqual(store.get("interviews", "I-0001"), stillFailed);
});
