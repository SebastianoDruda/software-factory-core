// A question answered in the person's own words: under its answers, or in
// the chat's box.

import assert from "node:assert/strict";
import { test } from "node:test";

import { explorationsFactory } from "./explorations-factory.ts";

const chips = (...labels: string[]) => labels.map((label) => ({ label }));

const who = {
  kind: "answers",
  question: "Who is it for?",
  chips: chips("Owners", "Staff"),
};

test("a question stays open when Doodle says so, and folds with Doodle's reply to their words", async () => {
  const factory = await explorationsFactory([
    { calls: [["ask", who]], reply: "" },
    {
      calls: [
        ["ask", who],
        ["ask", { kind: "open" }],
      ],
      reply: "The people you invite.",
    },
    { calls: [], reply: "Drivers, then." },
  ]);
  try {
    await factory.press("/say", { id: "X-3", text: "An idea" });
    const asked = await factory.settled("X-3");
    // Nothing said beside it: the box stands alone.
    const doodle = asked.talk.messages.at(-1)!;
    assert.equal(doodle.text, "<!-- step: ask -->");
    const id = doodle.ask?.id ?? "";
    await factory.press("/say", { id: "X-3", text: "Who can that be?" });
    const back = await factory.settled("X-3");
    assert.match(
      factory.seen.at(-1)?.prompt ?? "",
      /Still open under your earlier message: “Who is it for\?”.*kind open/,
    );
    assert.match(factory.answers[1]?.[0] ?? "", /shown already/);
    assert.equal(back.talk.messages.filter((one) => one.ask).length, 1);
    const open = back.talk.messages.find((one) => one.ask?.id === id);
    assert.equal(open?.ask?.answered, undefined);
    assert.equal(
      back.talk.messages.at(-1)?.text,
      "<!-- step: ask -->\n\nThe people you invite.",
    );
    // Their words answered it: Doodle only replies.
    await factory.press("/say", { id: "X-3", text: "The drivers, really" });
    const after = await factory.settled("X-3");
    const folded = after.talk.messages.find((one) => one.ask?.id === id);
    const kept = { own: true, words: "The drivers, really" };
    assert.deepEqual(folded?.ask?.answered, kept);
    // Still so after a reload.
    const reread = factory.store.conversation("X-3");
    assert.deepEqual(
      reread.messages.find((one) => one.ask?.id === id)?.ask?.answered,
      kept,
    );
    const late = await factory.press("/answer", {
      id: "X-3",
      ask: id,
      picked: ["Owners"],
      text: "Owners",
    });
    assert.equal(late.status, 409);
  } finally {
    await factory.close();
  }
});

test("a help that asks back leaves the question open", async () => {
  const factory = await explorationsFactory([
    { calls: [["ask", who]], reply: "" },
    { calls: [], reply: "The people you invite." },
  ]);
  try {
    await factory.press("/say", { id: "X-3", text: "An idea" });
    await factory.settled("X-3");
    await factory.press("/say", {
      id: "X-3",
      text: "What do you mean?",
      asksBack: true,
    });
    const after = await factory.settled("X-3");
    const ask = after.talk.messages.find((one) => one.ask)?.ask;
    assert.equal(ask?.answered, undefined);
  } finally {
    await factory.close();
  }
});

test("words whose reply failed do not fold the question when they then ask back", async () => {
  const turns = [{ calls: [["ask", who] as [string, typeof who]], reply: "" }];
  const factory = await explorationsFactory(turns);
  try {
    await factory.press("/say", { id: "X-3", text: "An idea" });
    await factory.settled("X-3");
    // No turn left: Doodle's run fails.
    await factory.press("/say", { id: "X-3", text: "Drivers" });
    await factory.settled("X-3");
    const reply = { calls: [], reply: "The people you invite." };
    turns.push(reply, reply);
    await factory.press("/say", {
      id: "X-3",
      text: "What do you mean?",
      asksBack: true,
    });
    const after = await factory.settled("X-3");
    const ask = after.talk.messages.find((one) => one.ask)?.ask;
    assert.equal(ask?.answered, undefined);
  } finally {
    await factory.close();
  }
});

test("their own idea goes with what they ticked, or alone", async () => {
  const several = { ...who, several: true };
  const factory = await explorationsFactory([
    { calls: [["ask", several]], reply: "" },
    {
      calls: [["ask", { ...who, question: "Which first?" }]],
      reply: "Both, then.",
    },
    { calls: [], reply: "Got it." },
  ]);
  try {
    await factory.press("/say", { id: "X-3", text: "An idea" });
    const first = (await factory.settled("X-3")).talk.messages.at(-1)!.ask!;
    const nothing = await factory.press("/answer", {
      id: "X-3",
      ask: first.id,
      picked: [],
      own: "  ",
      text: "x",
    });
    assert.equal(nothing.status, 409);
    await factory.press("/answer", {
      id: "X-3",
      ask: first.id,
      picked: ["Owners"],
      own: "There is more to it",
      text: "Owners\nThere is more to it",
    });
    const second = (await factory.settled("X-3")).talk.messages.at(-1)!.ask!;
    // One to pick: an answer or their own words, never both.
    const both = await factory.press("/answer", {
      id: "X-3",
      ask: second.id,
      picked: ["Staff"],
      own: "Neither",
      text: "x",
    });
    assert.equal(both.status, 409);
    await factory.press("/answer", {
      id: "X-3",
      ask: second.id,
      picked: [],
      own: "Neither",
      text: "Neither",
    });
    await factory.settled("X-3");
    const reread = factory.store.conversation("X-3");
    assert.deepEqual(
      reread.messages.flatMap((one) => one.ask?.answered ?? []),
      [
        { picked: ["Owners"], words: "There is more to it" },
        { picked: [], words: "Neither" },
      ],
    );
  } finally {
    await factory.close();
  }
});
