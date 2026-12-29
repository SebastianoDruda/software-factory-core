// A card in Review with open lines, and a pretend Mimic, for the tests of Run
// the checks.

import assert from "node:assert/strict";
import { join } from "node:path";
import { type Claude } from "@software-factory/core";
import { Jobs } from "../src/extensions/factory/builder/jobs.ts";
import { BoardWork } from "../src/extensions/factory/builder/board-work.ts";
import { openCopies } from "../src/extensions/factory/builder/open-lines-copy.ts";
import { markComment } from "../src/extensions/factory/builder/protocol.ts";
import {
  pageMark,
  reviewedIn,
} from "../src/extensions/factory/builder/review-note.ts";
import { computerKind } from "../src/extensions/factory/builder/open-lines.ts";
import { openLinesRoutes } from "../src/extensions/factory/open-lines-routes.ts";
import type { PageLine } from "../src/page-view.ts";
import { available, settled } from "./builder-stage.ts";
import { until } from "./builder-waits.ts";
import { inReview, type StageOptions } from "./merge-job-stage.ts";
import { callTool, finishing } from "./pretend-finish.ts";

export const OPEN = "The list can be saved";
export const PERSON = "It opens in the owner's Safari";
export const DONE = "The list is sorted";

export const PAGE_LINES: PageLine[] = [
  { result: "works", text: DONE, body: "Seen while building." },
  { result: "untried", text: OPEN, body: "Not tried: no time." },
  { result: "partly", text: PERSON, body: "Only Chrome was tried." },
];

export const elsewhere = computerKind() === "mac" ? "windows" : "mac";

type Turn = (options: Parameters<Claude["run"]>[0]) => Promise<string>;

// Mimic: tells of its first line that it works and of the second that only a
// person can try it, and ends with "needs you".
export const mimic: Turn = async (options) => {
  await callTool(options, "result", {
    line: 1,
    result: "works",
    saw: "Saved it, and it opened.",
  });
  await callTool(options, "result", {
    line: 2,
    result: "untried",
    saw: "Open it in Safari.",
    for_person: true,
  });
  return "Looked.\nDECIDE: Try it in Safari.\nSTATUS: needs-you";
};

export async function staged(
  lines: PageLine[] = PAGE_LINES,
  turn: Turn = mimic,
  options: StageOptions = {},
) {
  const numbers = options.cards ?? [2];
  let gate: Promise<void> = Promise.resolve();
  const prompts: string[] = [];
  const claude: Claude = finishing({
    run: async (asked) => {
      prompts.push(asked.prompt);
      await gate;
      return { ok: true, text: await turn(asked) };
    },
  });
  const stage = await inReview(options);
  const project = join(stage.folder, "project");
  const copies = join(stage.folder, "copies");
  const trial = {
    openCopies: openCopies({
      project,
      copies,
      available,
      shell: () => Promise.resolve({ ok: true, output: "" }),
    }),
    claude,
    computer: () => "This computer",
  };
  Object.assign(stage.jobs.options, trial);
  for (const number of numbers) {
    const card = stage.kept.get(number);
    assert.ok(card);
    card.comments.push({
      author: "me",
      at: "2026-02-01T00:00:00Z",
      where: "card",
      body: markComment(
        `Built.\n\n${pageMark({ page: { title: null, intro: "", lines, after: "" }, word: "needs you", say: "Look." })}`,
        "review-ready",
      ),
    });
  }
  const tools = () => ({
    cards: stage.board.cards,
    openLines: {
      queue: stage.work.openLines,
      me: "me",
      computer: "This computer",
    },
    merging: (n: number) => stage.work.merges.has(n),
    take: () => Promise.resolve(),
  });
  const routes = openLinesRoutes(tools);
  const press = (route: string, body: object) =>
    routes[`POST /api/kobble/factory/open-lines${route}`]?.(
      body,
      new URL("https://x/"),
    );
  // Holds Mimic still until opened.
  const hold = () => {
    let open = () => {};
    gate = new Promise((done) => (open = done));
    return open;
  };
  const reviewed = (number = 2) => {
    const found = reviewedIn(stage.kept.get(number)?.comments ?? []);
    assert.ok(found);
    return found;
  };
  const lineOf = (text: string, number = 2) =>
    reviewed(number).page.lines.find((one) => one.text === text);
  // The same Kobble started anew, with the same trial.
  const restart = () => {
    stage.work.stop();
    const jobs = new Jobs({
      cards: stage.board.cards,
      codeHost: stage.host.codeHost,
      claude,
      available,
      runs: stage.runs,
      copies: stage.jobs.options.copies,
      shell: stage.jobs.options.shell,
      openCopies: trial.openCopies,
    });
    const work = new BoardWork({
      cards: stage.board.cards,
      pullRequests: stage.host.codeHost,
      jobs,
      onChange: () => undefined,
    });
    work.openLines.resume();
    return work;
  };
  return {
    ...stage,
    routes,
    press,
    hold,
    prompts,
    reviewed,
    lineOf,
    restart,
    project,
  };
}

// The board's work settled, and no run left.
export const over = async (work: BoardWork) => {
  await until(() => work.openLines.numbers().length === 0, "Mimic goes on.");
  await settled(work);
};

export const started = async (check: () => boolean) => {
  for (let n = 0; n < 500 && !check(); n++)
    await new Promise((done) => setTimeout(done, 10));
  assert.ok(check(), "Mimic started");
};
