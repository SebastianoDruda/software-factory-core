import assert from "node:assert/strict";
import { test } from "node:test";

import { UNNAMED } from "@software-factory/core";

import { removeEmptyOnes } from "../src/extensions/explorations/beginning.ts";
import { drawingIn } from "../src/extensions/explorations/idea-picture.ts";
import type { ExplorationsView } from "../src/extensions/explorations/views.ts";
import { explorationsFactory } from "./explorations-factory.ts";

// An idea starts in the Planning page's box: nothing is made before somebody
// said something, and each one has a clear name and one small picture.

const PICTURE =
  '<svg viewBox="0 0 240 140"><rect width="10" height="10"/></svg>';
const ORDERS = "Let people print the orders of a day";

type Factory = Awaited<ReturnType<typeof explorationsFactory>>;

const listed = async (factory: Factory) =>
  (await factory.read<ExplorationsView>("/api/kobble/explorations")).exploring;

const ids = (factory: Factory) =>
  factory.store.all("explorations").map((one) => one.id);

const send = (factory: Factory, body: Record<string, unknown>) =>
  factory.press("/begin", { once: "a", text: "", ...body });

const idOf = (answer: { body: Record<string, unknown> }) =>
  (answer.body.exploration as { id: string }).id;

async function until(holds: () => boolean | Promise<boolean>) {
  while (!(await holds()))
    await new Promise((resolve) => setTimeout(resolve, 10));
}

test("words sent make one exploration, say them to Doodle and, named, draw its picture", async () => {
  const factory = await explorationsFactory([
    {
      calls: [
        [
          "write_plan",
          {
            title: "A day's orders can be printed",
            picture: "A printed list of orders.",
          },
        ],
      ],
      reply: "On paper, or also as a file?",
    },
  ]);
  try {
    const before = ids(factory);
    factory.drawings.next = `Here it is:\n${PICTURE}`;
    const first = await send(factory, { text: ORDERS });
    assert.equal(first.status, 200);
    const id = idOf(first);
    // Sent twice, it is still one.
    assert.equal(idOf(await send(factory, { text: ORDERS })), id);
    assert.deepEqual(ids(factory), [...before, id]);
    const page = await factory.settled(id);
    assert.equal(page.exploration.idea, ORDERS);
    assert.deepEqual(
      page.talk.messages.map((one) => one.from),
      ["you", "kobold"],
    );
    assert.equal(page.talk.messages[0]?.text, ORDERS);
    assert.match(factory.seen[0]?.prompt ?? "", /no picture yet/);
    const row = async () =>
      (await listed(factory)).find((one) => one.id === id);
    await until(async () => Boolean((await row())?.drawing));
    assert.equal((await row())?.title, "A day's orders can be printed");
    assert.match((await row())?.drawing ?? "", /^<svg xmlns=/);
    // Drawn once, in a turn of its own, told what it shows.
    assert.equal(factory.pictures.length, 1);
    assert.match(factory.pictures[0]?.prompt ?? "", /A printed list/);
  } finally {
    await factory.close();
  }
});

test("a drawing that fails holds up nothing, and the next answer tries again", async () => {
  const factory = await explorationsFactory([
    { calls: [], reply: "On paper?" },
    { calls: [], reply: "Good." },
  ]);
  try {
    const id = idOf(await send(factory, { text: ORDERS }));
    const first = await factory.settled(id);
    assert.equal(first.talk.messages.at(-1)?.text, "On paper?");
    assert.equal(first.talk.problem, null);
    await until(() => factory.pictures.length === 1);
    factory.drawings.next = PICTURE;
    await factory.press("/say", { id, text: "Yes." });
    await factory.settled(id);
    await until(async () =>
      Boolean((await listed(factory)).find((one) => one.id === id)?.drawing),
    );
  } finally {
    await factory.close();
  }
});

test("a picture alone starts one with no name yet; a send that fails leaves nothing", async () => {
  const factory = await explorationsFactory([{ calls: [], reply: "Nice." }]);
  try {
    const before = ids(factory);
    assert.equal((await send(factory, { text: "  " })).status, 409);
    const broken = await send(factory, {
      once: "b",
      pictures: ["not a picture"],
    });
    assert.equal(broken.status, 409);
    assert.deepEqual(ids(factory), before);
    const png =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABh6FO1AAAAABJRU5ErkJggg==";
    const sent = await send(factory, { once: "c", pictures: [png] });
    const page = await factory.settled(idOf(sent));
    assert.equal(page.exploration.title, UNNAMED);
    assert.equal(page.talk.messages[0]?.pictures?.length, 1);
    // A new mark with another picture: a new idea, holding that one.
    const other = png.replace("NgYGBgAAAABQ", "P4z8DwHwAFAAH");
    const next = idOf(await send(factory, { once: "d", pictures: [other] }));
    assert.notEqual(next, idOf(sent));
    const held = await factory.settled(next);
    assert.equal(held.talk.messages.at(0)?.pictures?.length, 1);
    assert.notDeepEqual(
      held.talk.messages.at(0)?.pictures,
      page.talk.messages.at(0)?.pictures,
    );
  } finally {
    await factory.close();
  }
});

test("a call ended without a word leaves none; one with a word stays", async () => {
  const factory = await explorationsFactory([{ calls: [], reply: "Yes?" }]);
  try {
    const before = ids(factory);
    const silent = idOf(await factory.press("/talk"));
    // Not in any list while nobody said anything.
    assert.ok(!(await listed(factory)).some((one) => one.id === silent));
    const left = await factory.press("/leave", { id: silent });
    assert.equal(left.body.removed, true);
    assert.deepEqual(ids(factory), before);
    const spoken = idOf(await factory.press("/talk"));
    await factory.press("/say", { id: spoken, text: "Print the orders." });
    const kept = await factory.press("/leave", { id: spoken });
    assert.equal(kept.body.removed, false);
    await factory.settled(spoken);
    assert.ok((await listed(factory)).some((one) => one.id === spoken));
  } finally {
    await factory.close();
  }
});

test("an empty one from before is removed; one with a single message stays", async () => {
  const factory = await explorationsFactory();
  try {
    const before = ids(factory);
    const old = (id: string) =>
      factory.store.put("explorations", {
        id,
        title: "New idea",
        status: "exploring",
        personas: [],
        signals: [],
        heard: [],
        idea: "",
        created: new Date().toISOString(),
        work: null,
      });
    old("X-90");
    old("X-91");
    factory.store.saveConversation("X-91", {
      session: null,
      messages: [{ from: "you", text: "A word." }],
    });
    assert.ok(!(await listed(factory)).some((one) => one.id === "X-90"));
    assert.equal(removeEmptyOnes(factory.store), 1);
    assert.deepEqual(ids(factory), [...before, "X-91"]);
  } finally {
    await factory.close();
  }
});

test("a drawing that could run or load anything is not kept", () => {
  assert.ok(drawingIn(PICTURE));
  for (const bad of [
    '<svg viewBox="0 0 1 1"><script>alert(1)</script></svg>',
    '<svg viewBox="0 0 1 1" onload="x()"></svg>',
    '<svg viewBox="0 0 1 1"><image href="https://example.com/a.png"/></svg>',
    '<svg viewBox="0 0 1 1"><rect fill="url(https://example.com/a)"/></svg>',
    "<svg><rect/></svg>",
    "no drawing here",
  ])
    assert.equal(drawingIn(bad), null, bad);
});
