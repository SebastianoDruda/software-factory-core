import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

import {
  type Claude,
  type RunOptions,
  startMemory,
} from "@software-factory/core";

import { Talk } from "../src/coach/talk.ts";
import { keptFile } from "../src/memory/files.ts";
import { note, saveState, stateOf } from "../src/memory/state.ts";
import { explorationsFactory } from "./explorations-factory.ts";

// What Doodle is told about the shared memory with every message: the guide
// is read once, at the start of a talk, and was not enough by itself.

const made: string[] = [];
after(() => {
  for (const folder of made) rmSync(folder, { recursive: true, force: true });
});

async function toldDoodle(withMemory: boolean): Promise<string> {
  const factory = await explorationsFactory([{ calls: [], reply: "Ok." }]);
  try {
    // A new company has a memory already.
    if (!withMemory) rmSync(join(factory.root, "memory"), { recursive: true });
    await factory.press("/say", { id: "X-1", text: "No coloured borders." });
    await factory.settled("X-1");
    return factory.seen[0]?.prompt ?? "";
  } finally {
    await factory.close();
  }
}

test("Doodle is told to say what it keeps, before any question box", async () => {
  const told = await toldDoodle(true);
  assert.match(told, /“I'll remember that: …”/);
  assert.match(told, /before you ask anything/);
});

test("Doodle is told to ask which is right before writing against a fact", async () => {
  const told = await toldDoodle(true);
  assert.match(told, /ask which is right now/);
  assert.match(told, /leave that line until they answer/);
});

test("without a memory Doodle is told nothing about one", async () => {
  assert.doesNotMatch(await toldDoodle(false), /remember that/);
});

const ASK: [string, Record<string, unknown>] = [
  "ask",
  {
    kind: "answers",
    question: "Which is right now?",
    chips: [{ label: "Offices" }, { label: "Gardeners" }],
  },
];

test("a question after something was kept waits until it is said", async () => {
  const factory = await explorationsFactory([
    {
      did: ["Writing factory/memory/taste/borders.md"],
      calls: [ASK, ASK],
      reply: "I'll remember that.",
    },
  ]);
  try {
    await factory.press("/say", { id: "X-1", text: "No coloured borders." });
    await factory.settled("X-1");
    assert.match(factory.answers[0]?.[0] ?? "", /“I'll remember that: …”/);
    // Once: asked again it goes through, so a turn never gets stuck on it.
    assert.doesNotMatch(factory.answers[0]?.[1] ?? "", /I'll remember that/);
    const last = factory.store.conversation("X-1").messages.at(-1);
    assert.match(last?.text ?? "", /step: ask -->\s+Which is right now/);
  } finally {
    await factory.close();
  }
});

const HELD = { kind: "held", folder: "competitors" } as const;

// A line the sharing left for the team, waiting for Doodle's next turn.
function waiting(project: string): void {
  const state = stateOf(project);
  note(state, "held competitors", HELD);
  saveState(project, state);
}

test("Kobble puts a waiting line under Doodle's answer itself, once", async () => {
  const factory = await explorationsFactory([
    { calls: [ASK], reply: "Two ways to go." },
    { calls: [], reply: "Ok." },
  ]);
  try {
    waiting(factory.project);
    await factory.press("/say", { id: "X-1", text: "What next?" });
    await factory.settled("X-1");
    // Said by Kobble, whatever Doodle's words are, and Doodle is told so.
    const last = factory.store.conversation("X-1").messages.at(-1);
    assert.deepEqual(last?.memory, [HELD]);
    assert.match(last.text, /Which is right now/);
    assert.match(factory.seen[0]?.prompt ?? "", /May be shared: competitors/);
    assert.match(factory.seen[0]?.prompt ?? "", /do not say or ask/);
    await factory.press("/say", { id: "X-1", text: "The first." });
    await factory.settled("X-1");
    const after = factory.store.conversation("X-1").messages.at(-1);
    assert.equal(after?.memory, undefined);
    assert.doesNotMatch(factory.seen[1]?.prompt ?? "", /competitors/);
  } finally {
    await factory.close();
  }
});

test("a line waits while the turn gets no answer", async () => {
  const factory = await explorationsFactory();
  try {
    waiting(factory.project);
    await factory.press("/say", { id: "X-1", text: "What next?" });
    await factory.settled("X-1");
    assert.deepEqual(stateOf(factory.project).notes, [HELD]);
    const said = factory.store.conversation("X-1").messages;
    assert.ok(said.every((one) => one.memory === undefined));
  } finally {
    await factory.close();
  }
});

function talking() {
  let options: RunOptions | null = null;
  const claude: Claude = {
    run(given) {
      options = given;
      return new Promise(() => {});
    },
  };
  const talk = new Talk({ claude, cwd: "/p", onChange: () => {} });
  talk.keepSteps(keptFile(project()));
  void talk.answer("Hello", undefined, { readOnly: true });
  return {
    talk,
    report: (line: string) => options?.onActivity(line),
    write: (text: string) => options?.onText?.(text),
  };
}

// A project with a memory and one design page.
function project(): string {
  const folder = mkdtempSync(join(tmpdir(), "memory-doodle-"));
  made.push(folder);
  startMemory(join(folder, "factory"));
  writeFileSync(
    join(folder, "factory", "factory.json"),
    JSON.stringify({
      name: "Acme",
      products: [],
      design: ["docs/ui/buttons.md"],
    }),
  );
  mkdirSync(join(folder, "docs", "ui"), { recursive: true });
  writeFileSync(join(folder, "docs", "ui", "buttons.md"), "# Buttons\n");
  return folder;
}

test("a write of the memory or a design page is not the prototype's code", () => {
  const { talk, report } = talking();
  report("Writing factory/memory/taste/borders.md");
  report("Editing docs/ui/buttons.md");
  report("Editing shop/src/app.ts");
  assert.match(
    talk.writing ?? "",
    /step: memory \| memory\/taste\/borders\.md/,
  );
  assert.match(talk.writing ?? "", /step: memory \| docs\/ui\/buttons\.md/);
  assert.match(talk.writing ?? "", /step: edit \| shop\/src\/app\.ts/);
});

test("what was kept counts as said once words came after it", () => {
  const quiet = talking();
  quiet.report("Writing factory/memory/taste/borders.md");
  assert.equal(quiet.talk.keptUnsaid(), true);
  const said = talking();
  said.report("Writing factory/memory/taste/borders.md");
  said.write("I'll remember that: no coloured borders.");
  said.report("Using write plan (setup)");
  assert.equal(said.talk.keptUnsaid(), false);
  const nothing = talking();
  nothing.report("Editing shop/src/app.ts");
  assert.equal(nothing.talk.keptUnsaid(), false);
});

// A command that names the project is refused while Doodle works (its
// rights), and after one it gave up on the memory.
test("Doodle is told to open the memory with its reading tools, not a command", async () => {
  assert.match(await toldDoodle(true), /reading tools, never a command/);
});
