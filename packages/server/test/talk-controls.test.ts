import assert from "node:assert/strict";
import { test } from "node:test";

import {
  type Claude,
  type ClaudeResult,
  CODEX_DOES_NOT_RUN,
  type RunOptions,
} from "@software-factory/core";

import { Talk } from "../src/coach/talk.ts";
import { problemOf } from "../src/coach/talk-parts.ts";

// The chat controls every kobold's conversation has: words said while it
// answers steer that answer, and Stop ends it.

const RIGHTS = { readOnly: true };

// A Claude Code whose turns end when the test says, with what it wrote so
// far; `tell` and `interrupt` only when asked for.
function heldClaude(can: { tell?: boolean; interrupt?: boolean }) {
  const prompts: string[] = [];
  const told: string[] = [];
  let ending: ((result: ClaudeResult) => void) | null = null;
  let options: RunOptions | null = null;
  const claude: Claude = {
    run(given) {
      prompts.push(given.prompt);
      options = given;
      return new Promise((resolve) => {
        ending = resolve;
      });
    },
    ...(can.tell
      ? {
          tell: (_session: string, message: string) => {
            told.push(message);
            return true;
          },
        }
      : {}),
    ...(can.interrupt
      ? {
          interrupt: () => {
            ending?.({ ok: false, text: "", error: "closed" });
            return true;
          },
        }
      : {}),
  };
  return {
    claude,
    prompts,
    told,
    write: (text: string) => options?.onText?.(text),
    takeIn: (count = 1) => options?.onTakenIn?.(count),
    end: (text: string, latest?: string) =>
      ending?.({ ok: true, text, ...(latest === undefined ? {} : { latest }) }),
  };
}

function talkOn(claude: Claude) {
  return new Talk({ claude, cwd: "/project", onChange: () => {} });
}

test("words said while the kobold answers go into its answer", async () => {
  const held = heldClaude({ tell: true });
  const talk = talkOn(held.claude);
  const turn = talk.answer(talk.heard("Make it blue") ?? "", undefined, RIGHTS);
  assert.equal(talk.heard("and round", " (attached)"), null);
  assert.deepEqual(held.told, ["and round (attached)"]);
  held.end("Blue and round.");
  await turn;
  // Never reported as taken in: it was in the turn, so it is not waiting.
  assert.deepEqual(
    talk.messages.map((m) => [m.text, m.waiting]),
    [
      ["Make it blue", undefined],
      ["Blue and round.", undefined],
      ["and round", undefined],
    ],
  );
  assert.equal(held.prompts.length, 1);
});

test("words said while the kobold works wait under its answer, then sit where it took them in", async () => {
  const held = heldClaude({ tell: true });
  const talk = talkOn(held.claude);
  const turn = talk.answer(talk.heard("Build it") ?? "", undefined, RIGHTS);
  held.write("Looking at the page.");
  talk.heard("make it blue");
  // Waiting: the answer so far is still one piece, the words under it.
  assert.deepEqual(
    talk.messages.map((m) => [m.text, m.waiting]),
    [
      ["Build it", undefined],
      ["make it blue", true],
    ],
  );
  assert.equal(talk.writing, "Looking at the page.");
  held.takeIn();
  assert.deepEqual(
    talk.messages.map((m) => [m.from, m.text, m.waiting]),
    [
      ["owner", "Build it", undefined],
      ["coach", "Looking at the page.", undefined],
      ["owner", "make it blue", undefined],
    ],
  );
  assert.equal(talk.writing, "");
  held.write("Blue it is.");
  held.end("Looking at the page.\n\nBlue it is.", "Blue it is.");
  await turn;
  assert.deepEqual(
    talk.messages.map((m) => m.text),
    ["Build it", "Looking at the page.", "make it blue", "Blue it is."],
  );
});

test("words taken in before the kobold wrote anything are not preceded by an empty answer", async () => {
  const held = heldClaude({ tell: true });
  const talk = talkOn(held.claude);
  const turn = talk.answer(talk.heard("Build it") ?? "", undefined, RIGHTS);
  talk.heard("blue please");
  held.takeIn();
  held.end("Blue.", "Blue.");
  await turn;
  assert.deepEqual(
    talk.messages.map((m) => m.from),
    ["owner", "owner", "coach"],
  );
});

test("words taken in keep the steps the kobold took before them where they happened", async () => {
  const held = heldClaude({ tell: true });
  const talk = talkOn(held.claude);
  talk.keepSteps();
  const turn = talk.answer(talk.heard("Build it") ?? "", undefined, RIGHTS);
  held.write("Reading the code.");
  talk.heard("use blue");
  held.takeIn();
  held.write("Blue.");
  held.end("Blue.", "Blue.");
  await turn;
  assert.deepEqual(
    talk.messages.map((m) => m.text),
    ["Build it", "Reading the code.", "use blue", "Blue."],
  );
});

test("words that cannot join the answer are answered right after it", async () => {
  const held = heldClaude({});
  const talk = talkOn(held.claude);
  const turn = talk.answer(talk.heard("Make it blue") ?? "", undefined, RIGHTS);
  assert.equal(talk.heard("and round"), null);
  assert.equal(talk.messages.at(-1)?.waiting, true);
  held.end("Blue.");
  await turn;
  assert.deepEqual(held.prompts, ["Make it blue", "and round"]);
  // Waiting no more: it is being answered.
  assert.equal(talk.messages.at(-1)?.waiting, undefined);
  assert.equal(talk.working, true);
  held.end("Round too.");
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(talk.working, false);
  assert.equal(talk.messages.at(-1)?.text, "Round too.");
});

test("Stop ends the answer, keeps what it wrote and shows no problem", async () => {
  const held = heldClaude({ interrupt: true });
  const talk = talkOn(held.claude);
  assert.equal(talk.stop(), false);
  const turn = talk.answer(talk.heard("Tell me all") ?? "", undefined, RIGHTS);
  held.write("First, the");
  assert.equal(talk.stop(), true);
  assert.equal(await turn, false);
  assert.equal(talk.working, false);
  assert.equal(talk.problem, null);
  assert.equal(talk.messages.at(-1)?.text, "First, the");
  void talk.answer("Go on", undefined, RIGHTS);
  assert.match(held.prompts.at(-1) ?? "", /I stopped your last answer/);
});

test("Stop is refused by a Claude Code that cannot stop a turn", () => {
  const held = heldClaude({});
  const talk = talkOn(held.claude);
  void talk.answer("Hello", undefined, RIGHTS);
  assert.equal(talk.stop(), false);
  assert.equal(talk.working, true);
});

// A promise for the turn's rights that the test keeps.
function rightsLater() {
  let ready: () => void = () => {};
  const rights = new Promise<typeof RIGHTS>((resolve) => {
    ready = () => {
      resolve(RIGHTS);
    };
  });
  return { rights, ready };
}

test("words said while a turn is getting ready go with it, not into a second turn", async () => {
  const held = heldClaude({});
  const talk = talkOn(held.claude);
  const later = rightsLater();
  const turn = talk.answer(
    talk.heard("An idea") ?? "",
    undefined,
    later.rights,
  );
  assert.equal(talk.working, true);
  assert.equal(talk.heard("and more"), null);
  later.ready();
  await new Promise(setImmediate);
  held.end("Understood.");
  assert.equal(await turn, true);
  assert.deepEqual(held.prompts, ["An idea\n\nand more"]);
  assert.deepEqual(
    talk.messages.map((m) => [m.text, m.waiting]),
    [
      ["An idea", undefined],
      ["and more", undefined],
      ["Understood.", undefined],
    ],
  );
});

test("Stop while a turn is getting ready ends it before it starts", async () => {
  const held = heldClaude({ interrupt: true });
  const talk = talkOn(held.claude);
  const later = rightsLater();
  const turn = talk.answer(
    talk.heard("An idea") ?? "",
    undefined,
    later.rights,
  );
  assert.equal(talk.stop(), true);
  later.ready();
  assert.equal(await turn, false);
  assert.deepEqual(held.prompts, []);
  assert.equal(talk.working, false);
  assert.equal(talk.problem, null);

  // The words stand in the chat: the next turn reads them too.
  const next = talk.answer(talk.heard("Go on") ?? "", undefined, RIGHTS);
  await new Promise(setImmediate);
  held.end("Understood.");
  assert.equal(await next, true);
  assert.match(String(held.prompts[0]), /^An idea\n\nGo on/);
});

test("why a turn failed ends with one full stop", () => {
  assert.equal(
    problemOf("The conversation was closed.", "The explorer"),
    "The explorer stopped: The conversation was closed. Try again.",
  );
});

test("a Codex that does not run is told so, whatever words it printed", () => {
  const broken = `${CODEX_DOES_NOT_RUN}: see why. It said: auth: spawn node ENOENT`;
  assert.equal(
    problemOf(broken, "Sprocket", "codex"),
    `Sprocket stopped: ${broken}. Try again.`,
  );
});

test("only Claude Code failing to start is called not installed", () => {
  assert.match(problemOf("spawn claude ENOENT"), /not on this computer/);
  assert.match(
    problemOf("spawn codex ENOENT", "Sprocket", "codex"),
    /^Codex is not on this computer/,
  );
  const other = "ENOENT: no such file or directory, open '/tmp/notes.md'";
  assert.ok(problemOf(other).includes(other));
});

test("Codex failing to start is not called Claude Code missing", () => {
  const said = problemOf(
    "Codex is not on this computer. Install it, or set CODEX_PATH to where it is and restart Kobble.",
    "Doodle",
  );
  assert.match(said, /^Doodle stopped: Codex is not on this computer/);
  assert.doesNotMatch(said, /Claude/);
});
