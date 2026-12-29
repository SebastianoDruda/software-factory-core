import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { BoardWork } from "../src/extensions/factory/builder/board-work.ts";
import {
  builderOnIn,
  builderSwitchIn,
  rememberBuilder,
} from "../src/extensions/factory/builder/builder-switch.ts";
import { markComment } from "../src/extensions/factory/builder/protocol.ts";
import { pageMark } from "../src/extensions/factory/builder/review-note.ts";
import { readPage } from "../src/extensions/factory/builder/page.ts";
import { type Kept, pretendClaude, project, setUp } from "./builder-stage.ts";

// The builder's switch is remembered on this computer: switched off on a
// laptop that only explores, it stays off after a restart.

test("the builder is on until switched off, and stays as last switched", () => {
  const folder = join(mkdtempSync(join(tmpdir(), "switch-")), "copies");
  assert.equal(builderOnIn(folder), true);
  rememberBuilder(folder, false);
  assert.equal(builderOnIn(folder), false);
  rememberBuilder(folder, false);
  assert.equal(builderOnIn(folder), false);
  rememberBuilder(folder, true);
  assert.equal(builderOnIn(folder), true);
  const board = builderSwitchIn(folder);
  board.rememberBuilder(false);
  assert.equal(builderSwitchIn(folder).building, false);
});

test("switching the builder on the board is remembered; the coach's switch is not", async () => {
  const { copy } = await project();
  const { claude } = pretendClaude(() => "Done.\nSTATUS: done");
  const { board, prs, jobs } = setUp(new Map(), claude, copy, []);
  const told: boolean[] = [];
  const work = new BoardWork({
    cards: board.cards,
    pullRequests: prs.pullRequests,
    jobs,
    onChange: () => undefined,
    building: true,
    rememberBuilder: (on) => told.push(on),
  });
  work.switch("chat", false, "by the test");
  work.switch("build", false, "by the test");
  work.stop();
  assert.deepEqual(told, [false]);
});

test("a card in Review shows what is not proven on the board even while the builder is off", async () => {
  const { copy } = await project();
  const { claude } = pretendClaude(() => "Done.\nSTATUS: done");
  const note = markComment(
    `Built.\n\n${pageMark({ page: readPage("- [ ] The data changes on screen."), word: "works" })}`,
    "review-ready",
  );
  const kept = new Map<number, Kept>([
    [
      4,
      {
        title: "Show the data",
        stage: "review",
        body: "",
        comments: [
          { author: "f", body: note, at: "2026-01-01", where: "card" },
        ],
      },
    ],
    [5, { title: "Plain", stage: "review", body: "", comments: [] }],
  ]);
  const { work } = setUp(kept, claude, copy, []);
  await work.refresh();
  const marks = work.view().cards.map((c) => [c.number, c.proven]);
  work.stop();
  assert.deepEqual(marks, [
    [
      4,
      {
        total: 1,
        failed: [],
        partly: [],
        untried: ["The data changes on screen."],
      },
    ],
    [5, null],
  ]);
});

// Merged and moved to Done between two readings, a card is not read for its
// pull request any more: the one last seen open is looked up again.
test("a card in Done does not keep its pull request as open", async () => {
  const { copy } = await project();
  const { claude } = pretendClaude(() => "Done.\nSTATUS: done");
  const card: Kept = {
    title: "Show the data",
    stage: "review",
    body: "",
    comments: [],
  };
  const { work, prs } = setUp(new Map([[4, card]]), claude, copy, []);
  const pr = await prs.pullRequests.open({
    branch: "factory/issue-4",
    base: "main",
    title: "Show the data",
    body: "",
    draft: false,
  });
  const shown = () => work.view().cards.map((c) => c.pullRequestState);
  // Worked, so the pull requests are read; then switched off again, which
  // must make no difference to a card in Done.
  work.switch("chat", true, "by the test");
  await work.refresh();
  assert.deepEqual(shown(), ["open"]);
  work.switch("chat", false, "by the test");
  Object.assign(card, { stage: "done", closed: true });
  // Not told yet that it was merged: it is asked again the next time.
  await work.refresh();
  assert.deepEqual(shown(), ["open"]);
  Object.assign(pr, { state: "MERGED" });
  await work.refresh();
  work.stop();
  assert.deepEqual(shown(), ["merged"]);
});
