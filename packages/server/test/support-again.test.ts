import assert from "node:assert/strict";
import { test } from "node:test";

import type { Claude, RunOptions } from "@software-factory/core";

import type { SupportView } from "../src/kobble/support.ts";
import { pretendClaude } from "./pretend-claude.ts";
import { kobbleStage, stage } from "./stage.ts";
import { until, untilAnswer } from "./waiting.ts";

// A kobold that could not answer says why, and Try again asks the same once
// more: in Sprocket's chat and in the setup coach's.

const DOT =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

// A pretend Claude Code whose first turn does its calls, then fails.
function failsOnce(turns: Parameters<typeof pretendClaude>[0]) {
  const pretend = pretendClaude(turns);
  const prompts: string[] = [];
  const claude: Claude = {
    async run(options: RunOptions) {
      const result = await pretend.claude.run(options);
      prompts.push(options.prompt);
      return prompts.length === 1
        ? { ok: false, text: "", error: "API Error: 529 overloaded" }
        : result;
    },
  };
  return { claude, prompts };
}

async function sprocket(staged: Awaited<ReturnType<typeof stage>>) {
  let view!: SupportView;
  const read = async () => {
    view = (await (
      await fetch(`${staged.base}/api/kobble/support`)
    ).json()) as SupportView;
    return view;
  };
  const settled = async () => {
    await untilAnswer(async () => (await read()).writing === null);
    return view;
  };
  return { read, settled };
}

test("Try again asks Sprocket the same once: the question shows once, with its pictures", async () => {
  const { claude, prompts } = failsOnce([
    { calls: [], reply: "lost" },
    { calls: [], reply: "Press Build." },
  ]);
  const staged = await kobbleStage(claude);
  staged.session.createCompany({ name: "Acme", about: "" });
  try {
    const chat = await sprocket(staged);
    await staged.post("/api/kobble/support", {
      text: "How do I start a build?",
      page: "Factory",
      pictures: [DOT],
    });
    const failed = await chat.settled();
    assert.equal(
      failed.problem,
      "Sprocket stopped: API Error: 529 overloaded. Try again.",
    );
    assert.equal(failed.messages.length, 1);
    await staged.post("/api/kobble/support/again", {});
    const answered = await chat.settled();
    assert.equal(answered.problem, null);
    assert.deepEqual(
      answered.messages.map((m) => [m.from, m.text, m.pictures?.length]),
      [
        ["you", "How do I start a build?", 1],
        ["kobold", "Press Build.", undefined],
      ],
    );
    assert.equal(prompts[1], prompts[0]);
    // With nothing failed, Try again asks nothing.
    await staged.post("/api/kobble/support/again", {});
    assert.equal(prompts.length, 2);
  } finally {
    staged.server.close();
  }
});

test("Try again after Sprocket did something tells it not to do it twice", async () => {
  const { claude, prompts } = failsOnce([
    {
      calls: [
        ["factory_health", {}],
        ["add_exploration", { title: "Dark mode", idea: "A dark mode." }],
      ],
      reply: "lost",
    },
    { calls: [], reply: "It is in Signals." },
  ]);
  const staged = await kobbleStage(claude);
  staged.session.createCompany({ name: "Acme", about: "" });
  try {
    const chat = await sprocket(staged);
    await staged.post("/api/kobble/support", { text: "Keep a dark mode." });
    const failed = await chat.settled();
    // Its card shows what it did.
    assert.match(failed.messages.at(-1)?.text ?? "", /kind: signal/);
    await staged.post("/api/kobble/support/again", {});
    await chat.settled();
    assert.match(prompts[1] ?? "", /don't do it again: add_exploration \{/);
    // Reading changes nothing.
    assert.doesNotMatch(prompts[1] ?? "", /factory_health/);
    assert.match(prompts[1] ?? "", /Keep a dark mode\./);
  } finally {
    staged.server.close();
  }
});

test("Try again asks the setup coach the same once", async () => {
  const { claude, prompts } = failsOnce([
    { calls: [], reply: "lost" },
    { calls: [], reply: "Who is it for?" },
  ]);
  const staged = await stage(claude);
  try {
    await staged.post("/api/setup/say", { text: "A garden shop." });
    const view = () => staged.session.coach.view();
    await until(() => view().problem !== null && !view().working);
    await staged.post("/api/setup/again", {});
    await until(() => view().problem === null && !view().working);
    assert.deepEqual(
      view()
        .messages.map((m) => m.text)
        .slice(1),
      ["A garden shop.", "Who is it for?"],
    );
    assert.ok(prompts[1]?.endsWith("A garden shop."));
  } finally {
    staged.server.close();
  }
});
