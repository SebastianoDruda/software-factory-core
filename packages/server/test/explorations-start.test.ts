import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { explorationsFactory } from "./explorations-factory.ts";

// Starting an exploration: the kobold puts cards on the board with its
// tools, they are joined, and what the person does next reaches it.

test("starting one, the kobold puts cards on the board with its tools and points at what it means", async () => {
  const factory = await explorationsFactory([
    {
      calls: [
        ["card", { title: "Two ways", content: "<b>A page or a text</b>" }],
        ["card", { title: "Noah", content: "<b>Noah checks email first</b>" }],
        ["arrange", { arrow: { from: "idea", to: "card-1", label: "asks" } }],
        ["arrange", { point: "card-1" }],
        ["write_plan", { idea: "Guests are not sure the order worked." }],
      ],
      reply: "I put two cards on the board. What matters most to Noah?",
    },
    {
      calls: [
        ["card", { id: "card-1", content: "<b>A page or an SMS</b>" }],
        ["arrange", { arrow: { from: "idea", to: "card-1", off: true } }],
      ],
      reply: "Changed it.",
    },
  ]);
  try {
    assert.equal((await factory.press("/start", { id: "X-3" })).status, 200);
    const started = await factory.settled("X-3");
    assert.equal(started.exploration.status, "exploring");
    assert.equal(
      started.exploration.idea,
      "Guests are not sure the order worked.",
    );
    assert.deepEqual(
      started.board.things.map((t) => t.id),
      ["idea", "card-1", "card-2"],
    );
    assert.deepEqual(
      started.board.links.map((l) => [l.from, l.to, l.label]),
      // A card nothing was said about is joined to the one before it.
      [
        ["card-1", "card-2", ""],
        ["idea", "card-1", "asks"],
      ],
    );
    assert.deepEqual(started.talk.pointed, { thing: "card-1", times: 1 });
    assert.match(factory.answers[0]?.[0] ?? "", /card-1/);
    // A person moves a thing and attaches; the kobold hears it.
    await factory.press("/board", {
      id: "X-3",
      do: { act: "move", id: "card-2", x: 10, y: 20 },
    });
    await factory.press("/say", {
      id: "X-3",
      text: "Call it an SMS.",
      attached: ["card-1", "gone"],
    });
    const said = await factory.settled("X-3");
    const changed = said.board.things.find((t) => t.id === "card-1");
    assert.ok(changed?.kind === "card");
    assert.equal(changed.versions.length, 2);
    // The arrow it took away is gone; the other card's stays.
    assert.deepEqual(
      said.board.links.map((l) => [l.from, l.to]),
      [["card-1", "card-2"]],
    );
    const moved = said.board.things.find((t) => t.id === "card-2");
    assert.deepEqual(moved?.place, { x: 10, y: 20 });
    const [, second] = factory.seen;
    assert.ok(second);
    assert.match(second.prompt, /They attached, from the board: card card-1\./);
    assert.equal(second.session?.resume, true);
    const kept = readFileSync(
      join(factory.store.root, "explorations", "X-3", "conversation.md"),
      "utf8",
    );
    assert.match(kept, /^<!-- conversation: [\w-]+ -->/);
    // Started already: no second first look.
    await factory.press("/start", { id: "X-3" });
    assert.equal(factory.seen.length, 2);
    const refused = await fetch(
      `${factory.base}/api/kobble/explorations/mcp/X-3`,
      { method: "POST", body: "{}" },
    );
    assert.equal(refused.status, 403);
  } finally {
    await factory.close();
  }
});
