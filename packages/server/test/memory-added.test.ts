// What a turn added to the shared memory, as Kobble says it, and what stands
// in Doodle's panel instead of the chat.

import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { addedLines, takeBack } from "../src/memory/added.ts";
import {
  note,
  panelNotes,
  saveState,
  stateOf,
  waitingNotes,
} from "../src/memory/state.ts";

const PATH = "factory/memory/taste/a.md";

test("new lines are said; headings and code are not; a line made better keeps the old one", () => {
  const before = new Map([[PATH, "# About\n\n- Old, because.\n"]]);
  const better = new Map([[PATH, "# About\n\n- Better, because.\n"]]);
  assert.deepEqual(addedLines(before, better), [
    { path: PATH, line: "- Better, because.", was: "- Old, because." },
  ]);
  const more = new Map([
    [PATH, "# About\n\n- Old, because.\n- New, because.\n```\ncode\n```\n"],
  ]);
  assert.deepEqual(addedLines(before, more), [
    { path: PATH, line: "- New, because." },
  ]);
  assert.deepEqual(addedLines(before, before), []);
});

test("a sentence split in two is news only in its new part, which brings the old one back", () => {
  const old = "- Cancelling, removing or going back is a white button.";
  const rest = "- Removing or going back is a white button.";
  const news = "- Cancelling is a grey link.";
  const before = new Map([[PATH, `${old}\n`]]);
  assert.deepEqual(
    addedLines(before, new Map([[PATH, `${rest}\n${news}\n`]])),
    [{ path: PATH, line: news, was: old }],
  );
});

test("two sentences rewritten for one wish list only the news, and keep both old ones", () => {
  const old = [
    "- Removing or going back is a white button.",
    "- Cancelling is a grey link.",
  ];
  const now =
    "- Going back is a white button.\n- Removing and cancelling are a grey link.\n";
  assert.deepEqual(
    addedLines(
      new Map([[PATH, `${old.join("\n")}\n`]]),
      new Map([[PATH, now]]),
    ),
    [
      {
        path: PATH,
        line: "- Removing and cancelling are a grey link.",
        was: old.join("\n"),
      },
    ],
  );
});

test("a sentence a page wraps over lines is said and taken back whole", () => {
  const page =
    "# Button\n\n- One per page.\n- A grey link, everywhere,\n  also on phones.\n";
  const before = new Map([["a.md", "# Button\n\n- One per page.\n"]]);
  const [added] = addedLines(before, new Map([["a.md", page]]));
  assert.equal(added?.line, "- A grey link, everywhere, also on phones.");
  const project = mkdtempSync(join(tmpdir(), "wrapped-"));
  try {
    writeFileSync(join(project, "a.md"), page);
    takeBack(project, added);
    assert.equal(
      readFileSync(join(project, "a.md"), "utf8"),
      "# Button\n\n- One per page.\n",
    );
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
});

test("Forget it brings back the line that was made better", () => {
  const project = mkdtempSync(join(tmpdir(), "added-"));
  try {
    writeFileSync(join(project, "a.md"), "# About\n\n- Better.\n- Stays.\n");
    takeBack(project, { path: "a.md", line: "- Better.", was: "- Old." });
    assert.equal(
      readFileSync(join(project, "a.md"), "utf8"),
      "# About\n\n- Old.\n- Stays.\n",
    );
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
});

test("what was carried over or clashed goes to the panel, the rest to the chat", () => {
  const project = mkdtempSync(join(tmpdir(), "panel-"));
  try {
    const state = stateOf(project);
    note(state, "a", { kind: "carried", words: "Kept small." });
    note(state, "b", { kind: "held", folder: "competitors" });
    saveState(project, state);
    assert.equal(panelNotes(project).length, 1);
    assert.deepEqual(waitingNotes(project).shown(), [
      { kind: "held", folder: "competitors" },
    ]);
    assert.deepEqual(panelNotes(project), [
      { kind: "carried", words: "Kept small." },
    ]);
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
});
