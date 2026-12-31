import assert from "node:assert/strict";
import { test } from "node:test";

import { inEnvironment } from "./environment.ts";
import { pretendClaude } from "./pretend-claude.ts";

// A change Sprocket hands to Doodle is planned in its window: Doodle hears
// where the team is, takes its first look in the window's words, and hears the
// canvas again once the team is on it.

type Page = { talk: { writing: unknown; messages: unknown[] } };

// Sprocket hands the change over, as its tool does.
const HANDS_OVER = {
  calls: [
    [
      "explore_with_doodle",
      { title: "Weekly order", idea: "Order the same things each week." },
    ],
  ] as [string, Record<string, unknown>][],
  reply: "Doodle has it.",
};
const doodleHeard = (pretend: ReturnType<typeof pretendClaude>) =>
  pretend.seen.filter((one) =>
    /Where the team is now/.test(one.instructions ?? ""),
  );

async function handedOver(env: Awaited<ReturnType<typeof inEnvironment>>) {
  await env.press("/api/kobble/support", {
    text: "A weekly order",
    page: "home",
  });
  for (;;) {
    const { joined } = await env.read<{
      joined: { exploration: string } | null;
    }>("/api/kobble/support");
    if (joined) {
      await idle(env.read, joined.exploration);
      return joined.exploration;
    }
    await new Promise((done) => setTimeout(done, 10));
  }
}

async function idle(
  read: <T>(path: string) => Promise<T>,
  id: string,
): Promise<Page> {
  let page = await read<Page>(`/api/kobble/exploration?id=${id}`);
  while (page.talk.writing !== null) {
    await new Promise((done) => setTimeout(done, 10));
    page = await read<Page>(`/api/kobble/exploration?id=${id}`);
  }
  return page;
}

test("in the window, Doodle starts from the window's words and knows where the team is", async () => {
  const pretend = pretendClaude([
    HANDS_OVER,
    { calls: [], reply: "What matters most?" },
  ]);
  const env = await inEnvironment(pretend.claude);
  try {
    await handedOver(env);
    const [first] = doodleHeard(pretend);
    assert.match(
      first?.prompt ?? "",
      /start this exploration in Sprocket's window/,
    );
    assert.match(first?.instructions ?? "", /in Sprocket's window/);
  } finally {
    await env.close();
  }
});

test("opened on its canvas, Doodle hears the canvas again", async () => {
  const pretend = pretendClaude([HANDS_OVER, { calls: [], reply: "Here." }]);
  const env = await inEnvironment(pretend.claude);
  try {
    // Said while the first look still runs, the words would join that turn.
    const id = await handedOver(env);
    await env.press("/api/kobble/explorations/on-canvas", { id });
    await env.press("/api/kobble/explorations/say", {
      id,
      text: "Go on",
      attached: [],
    });
    await idle(env.read, id);
    const last = pretend.seen.at(-1);
    assert.match(last?.instructions ?? "", /They are on the canvas/);
  } finally {
    await env.close();
  }
});
