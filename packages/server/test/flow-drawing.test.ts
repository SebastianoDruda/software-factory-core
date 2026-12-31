import assert from "node:assert/strict";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { type Claude, run } from "@software-factory/core";

import { STUCK_LABEL, withPlan } from "../src/cards/cards.ts";
import { readRuns } from "../src/extensions/factory/builder/build-runs.ts";
import { FACTORY_LINE } from "../src/extensions/factory/builder/factory-line.ts";
import {
  type Kept,
  now,
  pretendBoard,
  pretendPullRequests,
  project,
  settled,
  setUp,
} from "./builder-stage.ts";
import { proven } from "./check-stage.ts";
import {
  aCard,
  checksThat,
  mainMoves,
  merging,
  writesHello,
} from "./merge-stage.ts";
import { found } from "./pretend-finish.ts";
import { isBuild, isRedTests, isTry } from "./step-prompts.ts";

// The drawing is the logic: every ending of every step is walked with
// stand-ins. Each move of a card must be an arrow of the flow, and every
// arrow must be walked.

const { line, fixers } = FACTORY_LINE;

// Every arrow of the drawing: on to the next step, back, to a fixer and
// from it, and to where a step ends a card.
function arrows(): string[] {
  const all: string[] = [];
  line.forEach((step, at) => {
    const next = line[at + 1];
    if (next) all.push(`${step.id} > ${next.id}`);
    if (step.fail && "back" in step.fail)
      all.push(`${step.id} > ${step.fail.back}`);
    for (const end of step.ends) all.push(`${step.id} > ${end.to}`);
  });
  for (const fixer of fixers) {
    if (!fixer.fixes) continue;
    all.push(`${fixer.fixes.step} > ${fixer.id}`);
    all.push(`${fixer.id} > ${fixer.fixes.step}`);
  }
  return all;
}

const walked = new Set<string>();

// One card built on a board that writes down every move with the step the
// card is at; the walk then adds the arrows its runs went along.
async function walk(
  kept: Map<number, Kept>,
  ...[claude, copy, more]: [
    Parameters<typeof setUp>[1],
    Parameters<typeof setUp>[2],
    Parameters<typeof setUp>[5],
  ]
) {
  const board = pretendBoard(kept);
  const moves: { step: string; to: string; stuck: boolean }[] = [];
  let runs = "";
  const stepOf = (card: number) =>
    readRuns(runs)
      .filter((one) => one.card === card)
      .at(-1)
      ?.steps.at(-1)?.step ?? "take";
  const set = setUp(kept, claude, copy, [], 1, {
    shell: checksThat(),
    ...more,
    cards: {
      ...board.cards,
      move: async (number, stage) => {
        moves.push({
          step: stepOf(number),
          to: stage,
          stuck: kept.get(number)?.labels?.includes(STUCK_LABEL) ?? false,
        });
        await board.cards.move(number, stage);
      },
    },
  });
  runs = set.runs;
  set.work.switch("build", true, "by the test");
  await settled(set.work);

  for (const move of moves) {
    const at = `${move.step} moved the card to ${move.to}`;
    const step = line.find((one) => one.id === move.step);
    if (move.to === "doing") assert.equal(move.step, "take", at);
    // A step that cannot go on stops the card, marked stuck, in Backlog.
    else if (move.to === "backlog") assert.ok(move.stuck, at);
    else {
      assert.ok(
        step?.ends.some((end) => end.to === move.to),
        `${at}: no arrow of the flow does that`,
      );
      walked.add(`${move.step} > ${move.to}`);
    }
  }
  for (const run of readRuns(runs)) {
    // A mend is the fix of red checks, done beside the line in a run of its
    // own: from the checks, and back to them.
    if (run.merge && run.steps.some((one) => one.step === "fix-checks")) {
      walked.add("checks > fix-checks").add("fix-checks > checks");
      continue;
    }
    for (const [at, record] of run.steps.entries()) {
      const next = run.steps[at + 1];
      if (next && record.outcome !== "stopped")
        walked.add(`${record.step} > ${next.step}`);
    }
  }
  return set;
}

// A card per walk, its copy and origin fresh. Bolt's fix for red tests is a
// file of its own.
async function stage(said: (prompt: string) => string | null = () => null) {
  const made = await project();
  const { claude: building, ...pretend } = writesHello(said);
  const claude: Claude = {
    run: async (options) => {
      if (isRedTests(options.prompt))
        writeFileSync(join(options.cwd, "app", "FIX.md"), "Fixed");
      return await building.run(options);
    },
  };
  return { ...made, ...pretend, kept: aCard(), claude };
}

const on = { mergeOnGreen: () => true };

test("to Done: built, proven and merged, after a red check and a change sent back", async () => {
  let checks = 0;
  const { copy, folder, kept, claude } = await stage((prompt) =>
    isTry(prompt) && ++checks === 1
      ? "1. No way to add the first item.\nSTATUS: back"
      : null,
  );
  await walk(kept, claude, copy, {
    ...on,
    codeHost: merging(folder).codeHost,
    shell: checksThat(undefined, (run) => run === 1),
  });
  assert.equal(kept.get(2)?.stage, "done");
});

test("a red quick check goes to its fixer and back", async () => {
  const { copy, kept } = await stage();
  // Code no test imports: all tests run in its place.
  const code: Parameters<typeof setUp>[1] = {
    run: (options) => {
      if (isBuild(options.prompt))
        writeFileSync(join(options.cwd, "app", "hello.js"), "Hello");
      return Promise.resolve({ ok: true, text: "Done.\nSTATUS: done" });
    },
  };
  const shell = checksThat(undefined, (run) => run === 1);
  await walk(kept, code, copy, { shell });
  assert.equal(kept.get(2)?.stage, "review");
});

test("main moved twice: handed to the merge job, back to the checks, merged", async () => {
  const { copy, folder, kept, claude } = await stage();
  // Once under the build, which hands over to the merge job, and once under
  // that job, which goes back to the tests itself.
  let moved = 0;
  await walk(kept, claude, copy, {
    ...on,
    codeHost: merging(folder).codeHost,
    shell: checksThat(async () => {
      if (++moved > 2) return;
      await mainMoves(folder);
    }),
  });
  assert.equal(kept.get(2)?.stage, "done");
});

// Claude, with a word of the product changed while it tries the card.
function fixedByTry(
  claude: Parameters<typeof setUp>[1],
): Parameters<typeof setUp>[1] {
  return {
    run: async (options) => {
      if (isTry(options.prompt))
        writeFileSync(join(options.cwd, "app", "WORD.md"), "a word");
      return await claude.run(options);
    },
  };
}

test("Mimic changes the product of a card that merges by itself: merged", async () => {
  const { copy, folder, kept, claude } = await stage();
  const codeHost = merging(folder).codeHost;
  await walk(kept, fixedByTry(claude), copy, { ...on, codeHost });
  assert.equal(kept.get(2)?.stage, "done");
});

test("Mimic changes the product of a card that waits in Review: back to the tests", async () => {
  const { copy, folder, kept, claude } = await stage();
  const codeHost = merging(folder).codeHost;
  await walk(kept, fixedByTry(claude), copy, { codeHost });
  assert.equal(kept.get(2)?.stage, "review");
});

test("main clashing with the card's work goes to the fixer and back", async () => {
  const { copy, folder } = await project();
  const kept = aCard();
  const writes: Parameters<typeof setUp>[1] = {
    run: async (options) => {
      const fixing = options.prompt.includes("app/SAME.md");
      if (fixing || isBuild(options.prompt))
        writeFileSync(
          join(options.cwd, "app", "SAME.md"),
          fixing ? "both" : "ours",
        );
      // The fixer finishes the merge, as the skill says.
      if (fixing) {
        await run("git", ["-C", options.cwd, "add", "app"]);
        await run("git", ["-C", options.cwd, "commit", "--no-edit"]);
      }
      return { ok: true, text: "Done.\nSTATUS: done" };
    },
  };
  await walk(kept, writes, copy, {});
  const card = kept.get(2);
  assert.ok(card);
  await mainMoves(folder, "app/SAME.md", "theirs");
  card.comments.push({
    author: "owner",
    body: "Once more, please.",
    at: now(),
    where: "card",
  });
  card.stage = "todo";
  await walk(kept, writes, copy, {});
  assert.equal(card.stage, "review", card.comments.at(-1)?.body);
});

test("to Review: not proven, and a merge the code host refuses", async () => {
  const off = await stage();
  await walk(off.kept, off.claude, off.copy, {});
  assert.equal(off.kept.get(2)?.stage, "review");

  const refused = await stage();
  await walk(refused.kept, refused.claude, refused.copy, on);
  assert.equal(refused.kept.get(2)?.stage, "review");
});

test("to Done before anything is built: merged already, upgraded already, done already", async () => {
  const merged = await stage();
  const prs = pretendPullRequests();
  prs.made.push({
    number: 7,
    url: "https://github.com/o/r/pull/7",
    state: "MERGED",
    draft: false,
    branch: "factory/issue-2",
    body: "",
    thread: [],
  });
  await walk(merged.kept, merged.claude, merged.copy, {
    codeHost: prs.pullRequests,
  });
  assert.equal(merged.kept.get(2)?.stage, "done");

  const upgraded = await stage();
  await mainMoves(
    upgraded.folder,
    "package.json",
    JSON.stringify({
      devDependencies: { "software-factory": "x#release-0.15.0" },
    }),
  );
  const old = upgraded.kept.get(2);
  assert.ok(old);
  old.title = "Upgrade Kobble to 0.15.0";
  await walk(upgraded.kept, upgraded.claude, upgraded.copy, {});
  assert.equal(old.stage, "done");

  const done = await project();
  const kept = new Map<number, Kept>([
    [
      2,
      {
        title: "There",
        stage: "todo",
        body: withPlan("", "x"),
        comments: [],
      },
    ],
  ]);
  const says: Parameters<typeof setUp>[1] = {
    run: (options) =>
      Promise.resolve({
        ok: true,
        text: isBuild(options.prompt)
          ? "It is there.\nSTATUS: already-done"
          : "Done.\nSTATUS: done",
      }),
  };
  await walk(kept, says, done.copy, {});
  assert.equal(kept.get(2)?.stage, "done");
});

test("to Done with nothing to change, to open no pull request", async () => {
  const { copy } = await project();
  const kept = aCard();
  // Build's work is taken out again by Try it: nothing is left to open.
  const nothing: Parameters<typeof setUp>[1] = {
    run: (options) => {
      const file = join(options.cwd, "app", "GONE.md");
      if (isBuild(options.prompt)) writeFileSync(file, "there");
      if (isTry(options.prompt)) rmSync(file, { force: true });
      return Promise.resolve({
        ok: true,
        text: isTry(options.prompt)
          ? found({ promises: [proven("x")] })
          : "Done.\nSTATUS: done",
      });
    },
  };
  await walk(kept, nothing, copy, {});
  assert.equal(kept.get(2)?.stage, "done");
});

test("a step that cannot go on stops the card in Backlog, stuck", async () => {
  const { copy, kept, claude } = await stage((prompt) =>
    isBuild(prompt) ? "Which colour?\nSTATUS: blocked" : null,
  );
  await walk(kept, claude, copy, {});
  assert.equal(kept.get(2)?.stage, "backlog");
});

test("every arrow of the drawing was walked", () => {
  assert.deepEqual(
    arrows().filter((arrow) => !walked.has(arrow)),
    [],
  );
});
