import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { readFinish } from "../src/cards/finish-mark.ts";
import { type Cards } from "../src/cards/cards.ts";
import { readyCheck } from "../src/cards/readiness.ts";
import { finishedCards } from "../src/extensions/explorations/hand-off-cards.ts";
import { outcomeOf } from "../src/extensions/explorations/hand-off-result.ts";
import { readNote } from "../src/extensions/factory/builder/protocol.ts";
import { fixSignals } from "../src/extensions/signals/actions.ts";
import { handOffGroups } from "../src/extensions/signals/hand-off.ts";
import type { SortGroup } from "../src/extensions/signals/sorter-helpers.ts";
import type { Post } from "../src/feedback/board.ts";
import { kobbleSender } from "../src/feedback/sender.ts";
import { standIn } from "./pretend-claude.ts";
import { acme } from "./sort-fixture.ts";

// A card only Kobble can fix never enters the build line: it waits in the
// backlog, stuck, and Kobble's board is told (while the team lets it). A
// pretend check and a pretend feedback board.

const KOBBLES = `The rules are Kobble's.\nKOBBLE: ${JSON.stringify({
  title: "Permission rules refuse a command",
  what: "A prototype copy refused a command.",
  expected: "The command runs.",
})}`;

function board() {
  const posts: string[] = [];
  return {
    posts,
    pretend: {
      posts: () => Promise.resolve([] as Post[]),
      thumb: () => Promise.resolve(),
      send: (_kind: string, title: string, body: string) => {
        posts.push(`${title}\n${body}`);
        return Promise.resolve({
          number: 3,
          url: "https://board/3",
          title,
        } as Post);
      },
    },
  };
}

// The cards as the check's callers move them.
function cardsKept() {
  const done: string[] = [];
  const said: string[] = [];
  const note = (line: string) => {
    done.push(line);
    return Promise.resolve();
  };
  const cards = {
    create: (_title: string, _body: string, stage: string) => {
      done.push(`#77 made in ${stage}`);
      return Promise.resolve({ number: 77 });
    },
    show: (number: number) => Promise.resolve({ number, stage: "backlog" }),
    move: (number: number, stage: string) =>
      note(`#${String(number)} to ${stage}`),
    comment: (_number: number, text: string) => {
      said.push(text);
      return Promise.resolve();
    },
    markStuck: (number: number) => note(`#${String(number)} stuck`),
    removeLabels: () => Promise.resolve(),
    setType: () => Promise.resolve(),
  } as unknown as Cards;
  return { cards, done, said };
}

function checkWith(
  reply: string | null,
  on: {
    sending?: boolean;
    cwd?: string;
    owner?: boolean;
    down?: boolean;
  } = {},
) {
  const kept = board();
  if (on.down)
    kept.pretend.posts = () => Promise.reject(new Error("no answer"));
  const { claude, seen } = standIn([reply]);
  const ready = readyCheck({
    claude,
    cwd: on.cwd ?? "/tmp",
    owner: on.owner ?? false,
    toKobble: kobbleSender({
      board: kept.pretend,
      words: () => ({ names: ["Acme"], paths: [] }),
      version: "1.0.0",
      byItself: () => on.sending ?? true,
    }),
  });
  return { ready, posts: kept.posts, seen };
}

function signalsIn() {
  const { store } = acme();
  store.put("signals", {
    id: "S-9001",
    type: "bug",
    source: "errors",
    sourceId: "one",
    customer: null,
    persona: null,
    at: "2026-12-10T09:00:00.000Z",
    text: "A prototype copy refuses a command.",
    status: "new",
    to: null,
    already: null,
  });
  return store;
}

const HELD = ["#77 made in backlog", "#77 stuck", "#77 to backlog"];

test("Signals' Fix holds a Kobble problem in the backlog, stuck, and sends one report", async () => {
  const store = signalsIn();
  const { cards, done, said } = cardsKept();
  const { ready, posts } = checkWith(KOBBLES);
  await fixSignals(store, ["S-9001"], () => cards, { ready });
  assert.deepEqual(done, HELD);
  assert.equal(posts.length, 1);
  const note = said.at(-1) ?? "";
  assert.equal(readNote(note), "kobbles");
  assert.match(note, /Reported to Kobble: https:\/\/board\/3/);
  const finish = readFinish(note);
  assert.equal(finish?.result === "factory_problem" && finish.held, true);
  // Handled, so Sieve does not take it up again.
  assert.equal(store.get("signals", "S-9001")?.to, "#77");
});

test("a bug that goes by itself is held the same, also one with a ticket on the board", async () => {
  for (const ticket of [null, 12]) {
    const store = signalsIn();
    const { cards, done } = cardsKept();
    const { ready, posts } = checkWith(KOBBLES);
    const group = {
      id: "G-1",
      title: "A command is refused",
      why: "",
      type: "bug",
      way: "open",
      signals: ["S-9001"],
      card: null,
      ...(ticket ? { ticket: { number: ticket } } : {}),
    } as unknown as SortGroup;
    await handOffGroups(
      [group],
      {
        store,
        project: ".",
        cards: () => cards,
        alone: true,
        ready,
      },
      { done: () => null, failed: () => undefined },
    );
    assert.deepEqual(done, ticket ? ["#12 stuck", "#12 to backlog"] : HELD);
    assert.equal(posts.length, 1);
  }
});

test("an exploration's card that is Kobble's is held, and said so", async () => {
  const { cards, done } = cardsKept();
  const { ready, posts } = checkWith(KOBBLES, { owner: true });
  const waits = await finishedCards(
    cards,
    [{ number: 7, text: "Change the rules." }],
    ready,
  );
  assert.deepEqual(done, ["#7 stuck", "#7 to backlog"]);
  assert.equal(posts.length, 1);
  assert.deepEqual(outcomeOf({ issue: 7, url: "", estimate: null, waits }), {
    state: "kobbles",
    card: 7,
  });
});

test("sending switched off, or a board that does not answer: held, and no claim that it was reported", async () => {
  for (const off of [{ sending: false }, { down: true }]) {
    const { cards, done, said } = cardsKept();
    const { ready, posts } = checkWith(KOBBLES, off);
    await finishedCards(cards, [{ number: 7, text: "x" }], ready);
    assert.deepEqual(done, ["#7 stuck", "#7 to backlog"]);
    assert.deepEqual(posts, []);
    const note = said.at(-1) ?? "";
    assert.doesNotMatch(note, /Reported to Kobble/);
    assert.match(note, /Permission rules refuse a command/);
  }
});

test("a project problem, a check that fails or answers badly: to To do, nothing sent", async () => {
  for (const reply of ["READY", null, "KOBBLE: not json", "KOBBLE: {}"]) {
    const { cards, done } = cardsKept();
    const { ready, posts } = checkWith(reply);
    await finishedCards(cards, [{ number: 7, text: "x" }], ready);
    assert.deepEqual(done, ["#7 to todo"]);
    assert.deepEqual(posts, []);
  }
});

test("in Kobble's own repository these cards are the work", async () => {
  const cwd = mkdtempSync(join(tmpdir(), "kobble-source-"));
  writeFileSync(
    join(cwd, "package.json"),
    JSON.stringify({ name: "software-factory-core" }),
  );
  const { cards, done } = cardsKept();
  const { ready, posts, seen } = checkWith(KOBBLES, { cwd });
  await finishedCards(cards, [{ number: 7, text: "x" }], ready);
  assert.deepEqual(done, ["#7 to todo"]);
  assert.deepEqual(posts, []);
  assert.equal(seen.length, 0);
});

test("a plan left to Bolt is still asked whose it is", async () => {
  const { ready } = checkWith(KOBBLES, { owner: true });
  const held = await ready("**Left to Bolt to decide:** the colour.");
  assert.ok(held && "kobble" in held);
});
