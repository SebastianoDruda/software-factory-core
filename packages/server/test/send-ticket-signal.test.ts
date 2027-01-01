import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { type HandOffState, KobbleStore } from "@software-factory/core";

import { KOBBLE_EXTENSIONS, KOBBLE_MODULES } from "../src/app/modules.ts";
import { servePlugged } from "../src/app/plug-board.ts";
import type { Cards } from "../src/cards/cards.ts";
import { handedOffCard } from "../src/extensions/explorations/hand-off-cards.ts";
import type { Host } from "../src/plugs/extension.ts";

// One signal sent on by itself (Fix, Explore, or Sprocket) that a ticket of
// Sieve's holds: the ticket goes, with all its signals, and the same work
// never stands on the board twice.

// A board that writes down what was done to it, in order.
function board(answers: boolean) {
  const done: string[] = [];
  const note = (line: string) => {
    done.push(line);
    return Promise.resolve();
  };
  const at = (number: number) => `#${String(number)}`;
  const cards = {
    create: (title: string) => {
      if (!answers) return Promise.reject(new Error("No answer."));
      done.push(`made ${title}`);
      return Promise.resolve({ number: 99, url: "" });
    },
    show: (number: number) => Promise.resolve({ number, stage: "backlog" }),
    list: () => Promise.resolve([]),
    bring: (number: number) => Promise.resolve({ number, url: "" }),
    writePlan: (number: number) => note(`${at(number)} planned`),
    move: (number: number, stage: string) => note(`${at(number)} to ${stage}`),
    comment: (number: number) => note(`${at(number)} comment`),
    close: (number: number) => note(`${at(number)} closed`),
    setType: (number: number, type: string) => note(`${at(number)} is ${type}`),
    markStuck: (number: number) => note(`${at(number)} stuck`),
    removeLabels: () => Promise.resolve(),
  } as unknown as Cards;
  return { cards, done };
}

type Ticket = {
  signals: string[];
  // Its issue on the board; null while it waits to be written there.
  number: number | null;
};

// Signals and Explorations served on a factory with these new signals (one
// with a number is a Backlog issue) and Sieve's ticket for some of them.
function factory(
  signals: Record<string, number | null>,
  ticket: Ticket | null,
  { answers = true, kobbles = false, found = null as number | null } = {},
) {
  const root = mkdtempSync(join(tmpdir(), "send-"));
  const store = new KobbleStore(root);
  for (const [id, issue] of Object.entries(signals))
    store.put("signals", {
      id,
      type: "bug",
      source: issue ? "backlog" : "note",
      sourceId: issue ? `#${String(issue)}` : null,
      customer: null,
      persona: null,
      at: "2026-12-10T09:00:00.000Z",
      text: `What ${id} says`,
      status: "new",
      to: null,
      already: null,
      ...(issue
        ? { issue: { number: issue, title: "An issue", url: "u/issue" } }
        : {}),
    });
  if (ticket)
    store.saveSorting({
      at: null,
      sorted: ticket.signals,
      done: [],
      groups: [
        {
          id: "G-1",
          title: "The basket empties",
          why: "Clear.",
          signals: ticket.signals,
          kind: "handoff",
          topic: "Basket",
          about: "It is lost.",
          detail: "The basket should stay.",
          type: "bug",
          area: null,
          proposals: [],
          again: null,
          card: found,
          exploration: null,
          moved: false,
          fresh: [],
          tryOut: null,
          ticket: {
            number: ticket.number,
            url: ticket.number ? "u/ticket" : null,
            borrowed: false,
            wrote: null,
            theirs: false,
          },
        },
      ],
    });
  const made = board(answers);
  const answer = kobbles
    ? 'KOBBLE: {"title":"A step fails","what":"It failed."}'
    : "READY";
  const nothing = () => Promise.reject(new Error("Not in this test."));
  const served = servePlugged(
    KOBBLE_MODULES,
    (_module, plug): Host => ({
      project: root,
      factory: root,
      claude: { run: () => Promise.resolve({ ok: true, text: answer }) },
      store: () => store,
      records: () => store,
      changed: () => undefined,
      stateChanged: () => undefined,
      activity: () => undefined,
      isOn: () => true,
      plug,
      slots: { code: {}, tasks: {} },
      kobbleHome: () => null,
      cards: () => made.cards,
      apps: () => [],
      app: nothing,
      browser: nothing,
      available: { kits: [], extensions: KOBBLE_EXTENSIONS },
      watch: () => () => undefined,
      connect: () => undefined,
      installTool: nothing,
    }),
    () => true,
  );
  const press = async (button: "fix" | "explore", body: object) => {
    const route = served.routes()[`POST /api/kobble/signals/${button}`];
    assert.ok(route);
    return await route(body, new URL("http://localhost"));
  };
  // Sprocket's send_signal, its hand-off to Bolt run to the end.
  const sprocket = async (
    id: string,
    to: "builder" | "doodle",
  ): Promise<HandOffState | undefined> => {
    const send = served
      .support()
      .flatMap((one) => one.handOffs)
      .find((one) => one.name === "send_signal");
    const said = await send?.run({ id, to });
    heard.push(said?.said ?? "");
    return await said?.handing?.run();
  };
  const heard: string[] = [];
  const to = (id: string) => store.get("signals", id)?.to;
  return {
    store,
    done: made.done,
    cards: made.cards,
    press,
    sprocket,
    heard,
    to,
  };
}

// What the board saw when ticket #50 itself went to To do, with Sieve's note.
const MOVED = ["#50 is bug", "#50 comment", "#50 to todo"];

test("Fix on one signal with a ticket moves the ticket, and makes no card", async () => {
  const kobble = factory(
    { "S-0001": null },
    { signals: ["S-0001"], number: 50 },
  );
  await kobble.press("fix", { id: "S-0001" });
  assert.deepEqual(kobble.done, MOVED);
  assert.equal(kobble.to("S-0001"), "#50");
});

test("Sprocket sends the ticket too, and shows its number", async () => {
  const kobble = factory(
    { "S-0001": null },
    { signals: ["S-0001"], number: 50 },
  );
  assert.deepEqual(await kobble.sprocket("S-0001", "builder"), {
    state: "done",
    card: 50,
  });
  assert.deepEqual(kobble.done, MOVED);
});

test("one of a ticket's signals takes them all along, listed once under Done", async () => {
  const signals = { "S-0001": null, "S-0002": null, "S-0003": null };
  const kobble = factory(signals, {
    signals: Object.keys(signals),
    number: 50,
  });
  await kobble.press("fix", { id: "S-0002" });
  assert.deepEqual(Object.keys(signals).map(kobble.to), ["#50", "#50", "#50"]);
  assert.deepEqual(
    kobble.store.sorting().done.map((one) => one.id),
    ["#50"],
  );
});

test("several sent at once: the ticket goes once, the rest share one card", async () => {
  const kobble = factory(
    { "S-0001": null, "S-0002": null, "S-0003": null, "S-0004": null },
    { signals: ["S-0001", "S-0002"], number: 50 },
  );
  await kobble.press("fix", { ids: ["S-0001", "S-0002", "S-0003", "S-0004"] });
  assert.deepEqual(kobble.done, [
    ...MOVED,
    "made What S-0003 says",
    "#99 is bug",
  ]);
  assert.equal(kobble.to("S-0002"), "#50");
  assert.equal(kobble.to("S-0004"), "#99");
});

test("a Backlog issue on Sieve's own ticket: the ticket moves, the issue is closed into it", async () => {
  const kobble = factory({ "S-0001": 40 }, { signals: ["S-0001"], number: 50 });
  await kobble.press("fix", { id: "S-0001" });
  assert.deepEqual(kobble.done, [...MOVED, "#40 comment", "#40 closed"]);
  assert.equal(kobble.to("S-0001"), "#50");
});

test("a ticket the board cannot take yet: refused with why, and no card", async () => {
  const kobble = factory(
    { "S-0001": null },
    { signals: ["S-0001"], number: null },
    { answers: false },
  );
  await assert.rejects(
    kobble.press("fix", { id: "S-0001" }),
    /not on the board yet/,
  );
  assert.deepEqual(kobble.done, []);
  assert.equal(kobble.store.get("signals", "S-0001")?.status, "new");
});

test("what only Kobble can fix stays in Backlog, and Sprocket says so", async () => {
  const kobble = factory(
    { "S-0001": null },
    { signals: ["S-0001"], number: 50 },
    { kobbles: true },
  );
  assert.deepEqual(await kobble.sprocket("S-0001", "builder"), {
    state: "kobbles",
    card: 50,
  });
  assert.deepEqual(kobble.done, [
    "#50 is bug",
    "#50 comment",
    "#50 comment",
    "#50 stuck",
    "#50 to backlog",
  ]);
});

test("Fix answers that it is held, with a ticket and without one", async () => {
  for (const number of [50, null]) {
    const signals = { "S-0001": null };
    const ticket = number ? { signals: ["S-0001"], number } : null;
    const held = factory(signals, ticket, { kobbles: true });
    assert.partialDeepStrictEqual(await held.press("fix", { id: "S-0001" }), {
      held: true,
    });
    const sent = factory(signals, ticket);
    assert.partialDeepStrictEqual(await sent.press("fix", { id: "S-0001" }), {
      held: false,
    });
  }
});

test("a signal without a ticket makes one card, and a handled one is refused", async () => {
  const kobble = factory({ "S-0001": null }, null);
  await kobble.press("fix", { id: "S-0001" });
  assert.deepEqual(kobble.done, ["made What S-0001 says", "#99 is bug"]);
  await assert.rejects(
    kobble.press("fix", { id: "S-0001" }),
    /handled already \(fixed\)/,
  );
});

test("Explore on a signal with a ticket keeps the ticket: handing off fills it in", async () => {
  for (const by of ["button", "Sprocket"]) {
    const kobble = factory(
      { "S-0001": null, "S-0002": null },
      { signals: ["S-0001", "S-0002"], number: 50 },
    );
    if (by === "button") await kobble.press("explore", { id: "S-0001" });
    else await kobble.sprocket("S-0001", "doodle");
    const [exploration] = kobble.store.all("explorations");
    assert.ok(exploration);
    assert.equal(exploration.issue, 50);
    assert.equal(kobble.to("S-0002"), exploration.id);
    const { card } = await handedOffCard(
      kobble.store,
      kobble.cards,
      exploration,
      "The plan",
    );
    assert.equal(card.number, 50);
    assert.deepEqual(
      kobble.done.filter((line) => line.startsWith("made")),
      [],
    );
  }
});

test("Add to goes to that exploration, also from a ticket", async () => {
  const kobble = factory(
    { "S-0001": null },
    { signals: ["S-0001"], number: 50 },
  );
  kobble.store.put("explorations", {
    id: "X-7",
    title: "A basket that stays",
    status: "exploring",
    personas: [],
    signals: [],
    heard: [],
    idea: "Keep it.",
    created: "2026-12-01T09:00:00.000Z",
    work: null,
  });
  const signal = kobble.store.get("signals", "S-0001");
  assert.ok(signal);
  kobble.store.put("signals", {
    ...signal,
    already: { kind: "exploration", id: "X-7", title: "A basket that stays" },
  });
  await kobble.press("explore", { id: "S-0001" });
  assert.equal(kobble.to("S-0001"), "X-7");
  assert.equal(kobble.store.all("explorations").length, 1);
});

test("with an open card about the same, the signals are added to it, and nobody says To do", async () => {
  const signals = { "S-0001": null, "S-0002": null };
  const held = { signals: Object.keys(signals), number: 50 };
  const kobble = factory(signals, held, { found: 8 });
  assert.deepEqual(await kobble.sprocket("S-0001", "builder"), {
    state: "done",
    card: 8,
    added: true,
    along: ["S-0002"],
  });
  assert.match(kobble.heard[0] ?? "", /also holds S-0002.*open card #8/);
  assert.ok(!kobble.done.some((line) => line.endsWith("to todo")));

  const pressed = factory(signals, held, { found: 8 });
  assert.partialDeepStrictEqual(await pressed.press("fix", { id: "S-0001" }), {
    added: true,
  });
});
