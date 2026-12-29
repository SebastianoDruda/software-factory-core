import assert from "node:assert/strict";
import { test } from "node:test";

import { Talk } from "../src/coach/talk.ts";
import { reporting } from "./reporting-claude.ts";

// A step the box or the board refused is not shown as done.

const RIGHTS = { readOnly: true };

test("a quick question the box refused is not shown as asked", async () => {
  const held = reporting();
  const talk = new Talk({
    claude: held.claude,
    cwd: "/p",
    onChange: () => {},
  });
  talk.keepSteps();
  const turn = talk.answer("Hello", undefined, RIGHTS);
  held.report("Using look at board (setup)");
  held.write("The board shows it.");
  held.report("Using ask (setup)");
  assert.match(talk.writing ?? "", /<!-- step: ask -->$/);
  held.report("A tool failed: “the ways” is still waiting");
  assert.equal(
    talk.writing,
    "<!-- step: look_at_board -->\n\nThe board shows it.",
  );
  // The question asked as words, and the box taking the next one.
  held.write("The board shows it.\n\nWhich do you prefer?");
  held.report("Using ask (setup)");
  held.end({ ok: true, text: "Which do you prefer?" });
  await turn;
  assert.match(talk.messages.at(-1)?.text ?? "", /Which do you prefer\?/);
});

test("a drop that did not happen is not shown as dropped", async () => {
  const held = reporting();
  const talk = new Talk({
    claude: held.claude,
    cwd: "/p",
    onChange: () => {},
  });
  talk.keepSteps();
  const turn = talk.answer("Drop it", undefined, RIGHTS);
  held.report("Using drop (setup)");
  held.report("A tool failed: Dropping failed, X-1 is still open");
  held.write("It is still open.");
  held.end({ ok: true, text: "It is still open." });
  await turn;
  assert.equal(talk.messages.at(-1)?.text, "It is still open.");
});

test("a refused plan write, app run, kept idea or hand-off leaves no step, and the earlier one that worked stays", async () => {
  const held = reporting();
  const talk = new Talk({
    claude: held.claude,
    cwd: "/p",
    onChange: () => {},
  });
  talk.keepSteps();
  const turn = talk.answer("Plan it", undefined, RIGHTS);
  held.report("Using write plan (setup): Ready times");
  // The same again, refused: the first one worked and stays.
  held.report("Using write plan (setup): Ready times");
  held.report("A tool failed: the text to replace is not there");
  for (const tool of ["write plan", "run app", "park", "send"]) {
    held.report(`Using ${tool} (setup): Refused`);
    held.report("A tool failed: refused");
  }
  // A second failure takes nothing more out.
  held.report("A tool failed: no such thing");
  held.write("Done.");
  held.end({ ok: true, text: "Done." });
  await turn;
  assert.equal(
    talk.messages.at(-1)?.text,
    "<!-- step: write_plan | Ready times -->\n\nDone.",
  );
});

// A turn of a talk that keeps its steps, for the refusals below.
function keeping() {
  const held = reporting();
  const talk = new Talk({ claude: held.claude, cwd: "/p", onChange: () => {} });
  talk.keepSteps();
  const turn = talk.answer("Tidy the board", undefined, RIGHTS);
  const end = async () => {
    held.write("Done.");
    held.end({ ok: true, text: "Done." });
    await turn;
    return talk.messages.at(-1)?.text;
  };
  return { held, talk, end };
}

const WROTE = "<!-- step: write_plan | Email link -->";

test("a card or an arrangement the board refused leaves no step, also live", async () => {
  const { held, talk, end } = keeping();
  held.report("Using card (setup): Email link", "a");
  held.report("A tool failed: There is no thing 'card-99'", "a");
  assert.equal(talk.writing, "", "the only step is gone at once");
  held.report("Using arrange (setup)", "b");
  held.report("A tool failed: There is no thing 'card-99'", "b");
  held.report("Using write plan (setup): Email link", "c");
  assert.equal(await end(), `${WROTE}\n\nDone.`);
});

test("steps started at once: a refusal takes out its own, not the newest", async () => {
  const { held, end } = keeping();
  held.report("Using card (setup): Email link", "a");
  held.report("Using arrange (setup)", "b");
  held.report("Using write plan (setup): Email link", "c");
  held.report("A tool failed: no", "a");
  held.report("A tool failed: no", "b");
  // A step that looks only, failing: nothing is taken out.
  held.report("Using look at board (setup)", "d");
  held.report("A tool failed: no", "d");
  held.report("A tool failed: no", "not a step");
  assert.equal(
    await end(),
    `${WROTE}\n\n<!-- step: look_at_board -->\n\nDone.`,
  );
});

test("the same card: refused then accepted shows once, and a refused repeat takes nothing back", async () => {
  const retried = keeping();
  retried.held.report("Using card (setup): Email link", "a");
  retried.held.report("A tool failed: no", "a");
  retried.held.report("Using card (setup): Email link", "b");
  const CARD = "<!-- step: card | Email link -->";
  assert.equal(await retried.end(), `${CARD}\n\nDone.`);
  // At once, and the first one is the refused one; then one after the other.
  for (const refused of ["a", "b"]) {
    const twice = keeping();
    twice.held.report("Using card (setup): Email link", "a");
    twice.held.report("Using card (setup): Email link", "b");
    twice.held.report("A tool failed: no", refused);
    assert.equal(await twice.end(), `${CARD}\n\nDone.`);
  }
});

test("a refused call to the Expert leaves no step", async () => {
  const { held, end } = keeping();
  held.report("Using call expert (setup)", "a");
  held.report("A tool failed: refused", "a");
  assert.equal(await end(), "Done.");
});
