import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { CORE_VERSION, run } from "@software-factory/core";

import { waitingPause } from "../src/extensions/factory/builder/decide.ts";
import { newerProjectVersion } from "../src/extensions/factory/builder/older-kobble.ts";
import { readNote } from "../src/extensions/factory/builder/protocol.ts";
import { STUCK_LABEL, withPlan } from "../src/cards/cards.ts";
import {
  type Kept,
  pretendClaude,
  project,
  settled,
  setUp,
} from "./builder-stage.ts";
import { inReview, lastOf } from "./merge-job-stage.ts";
import { mainMoves } from "./merge-stage.ts";

// A Kobble older than the version the project records: every card waits,
// without the older rules' docs faults, until Kobble is updated.

const agreed = (): Map<number, Kept> =>
  new Map([
    [
      2,
      {
        title: "Greet",
        stage: "todo",
        body: withPlan("Do it.", "Add a file."),
        comments: [],
      },
    ],
  ]);

// The project on main, with a version recorded and a knowledge base this
// Kobble finds faults in.
async function onMain(source: string, core: string | null, faulty = false) {
  const file = join(source, "factory", "factory.json");
  const settings = JSON.parse(readFileSync(file, "utf8")) as object;
  writeFileSync(
    file,
    JSON.stringify({ ...settings, ...(core ? { core } : {}) }),
  );
  if (faulty) {
    mkdirSync(join(source, "docs"), { recursive: true });
    writeFileSync(
      join(source, "docs", "index.md"),
      "# Co\n\n**Type:** Index · Answers: where?\n",
    );
  }
  const git = (...args: string[]) => run("git", ["-C", source, ...args]);
  await git("add", ".");
  await git("commit", "--quiet", "--allow-empty", "-m", "the project moves on");
  await git("push", "--quiet", "origin", "main");
}

const builds = () =>
  pretendClaude((options) => {
    writeFileSync(join(options.cwd, "app", "NEW.md"), "New");
    return "Done.\nSTATUS: done";
  });

const last = (kept: Map<number, Kept>) =>
  kept.get(2)?.comments.at(-1)?.body ?? "";

const later = (hours: number) => {
  const now = () => new Date(Date.now() + hours * 60 * 60_000);
  return { now };
};

async function go(stage: ReturnType<typeof setUp>) {
  stage.work.switch("build", true, "by the test");
  await stage.work.refresh();
  await settled(stage.work);
}

test("only a newer recorded version counts", async () => {
  const { source } = await project();
  assert.equal(await newerProjectVersion(source, "main"), null, "none");
  for (const [core, newer] of [
    ["0.0.1", null],
    [CORE_VERSION, null],
    ["99.0.0", "99.0.0"],
  ] as const) {
    await onMain(source, core);
    assert.equal(await newerProjectVersion(source, "main"), newer, core);
  }
});

test("a newer project: the card waits, says so once, and carries on once Kobble is updated", async () => {
  const { copy, source } = await project();
  await onMain(source, "99.0.0", true);
  const kept = agreed();
  const { claude, prompts } = builds();
  const more = { project: source };

  await go(setUp(kept, claude, copy, [], 1, more));
  assert.equal(kept.get(2)?.stage, "todo");
  assert.equal(prompts.length, 0);
  assert.equal(readNote(last(kept)), "paused");
  assert.match(
    last(kept),
    new RegExp(
      `this Kobble \\(${CORE_VERSION}\\) is older than the project's \\(99\\.0\\.0\\)`,
    ),
  );
  assert.equal(
    waitingPause(kept.get(2)?.comments ?? [], new Date(0))?.reason,
    "kobble-older",
  );

  const said = kept.get(2)?.comments.length;
  await go(
    setUp(kept, claude, copy, [], 1, { ...more, ...later(1) }, later(1)),
  );
  assert.equal(kept.get(2)?.comments.length, said, "not said again");

  // Kobble updated: the project is no longer ahead of it.
  await onMain(source, CORE_VERSION);
  const third = setUp(
    kept,
    claude,
    copy,
    [],
    1,
    { ...more, ...later(2) },
    later(2),
  );
  await go(third);
  assert.notEqual(prompts.length, 0, "the card is built");
});

test("the project moves ahead while the checks run: the card waits, and no finding reaches the builder", async () => {
  const { copy, source } = await project();
  await onMain(source, null, true);
  const kept = agreed();
  const { claude, prompts } = builds();
  let moved = false;
  const stage = setUp(kept, claude, copy, [], 1, {
    project: source,
    shell: async (_cwd, command) => {
      if (command === "npm test" && !moved) {
        moved = true;
        await onMain(source, "99.0.0");
      }
      return { ok: true, output: "" };
    },
  });
  await go(stage);
  assert.ok(moved);
  assert.equal(prompts.length, 1, "built once, no round of fixing");
  assert.equal(readNote(last(kept)), "paused");
  assert.match(last(kept), /older than the project's \(99\.0\.0\)/);
  assert.equal(kept.get(2)?.stage, "doing");
  assert.ok(!kept.get(2)?.labels?.includes(STUCK_LABEL));
  assert.equal(stage.prs.made.length, 0);
});

test("the same version, an older one or none: the docs faults are reported as before", async () => {
  for (const core of [null, "0.0.1", CORE_VERSION]) {
    const { copy, source } = await project();
    await onMain(source, core, true);
    const { claude, prompts } = builds();
    await go(setUp(agreed(), claude, copy, [], 1, { project: source }));
    assert.ok(
      prompts.some((prompt) => prompt.includes("The knowledge base (docs/)")),
      String(core),
    );
  }
});

for (const when of ["before", "while"] as const)
  test(`cards merged together wait too, the project moving ahead ${when} they are tested`, async () => {
    // From a clone of origin: main has moved on since the project was made.
    const ahead = async (folder: string) => {
      const file = join(folder, "project", "factory", "factory.json");
      const settings = JSON.parse(readFileSync(file, "utf8")) as object;
      await mainMoves(
        folder,
        "factory/factory.json",
        JSON.stringify({ ...settings, core: "99.0.0" }),
      );
      // As the factory's own look at main does (project-updates.ts).
      await run("git", ["-C", join(folder, "project"), "fetch", "-q"]);
    };
    // Set once card 2 is through its tests: the next run is the group's.
    let moves = false;
    const stage = await inReview({
      cards: [2, 3, 4],
      places: 3,
      during: async (_n, folder) => {
        if (!moves) return;
        moves = false;
        await ahead(folder);
      },
    });
    stage.jobs.options.project = join(stage.folder, "project");
    const held = stage.gates.close("merge");
    stage.work.merges.add(2, true);
    await held;
    stage.work.merges.add(3, true);
    stage.work.merges.add(4, true);
    if (when === "before") await ahead(stage.folder);
    else moves = true;
    stage.gates.open("merge");
    await settled(stage.work);

    for (const number of [3, 4]) {
      const card = stage.kept.get(number);
      assert.equal(card?.stage, "review", String(number));
      assert.match(lastOf(card), /older than the project's \(99\.0\.0\)/);
      assert.equal(
        card.comments.filter((one) => /older than/.test(one.body)).length,
        1,
      );
    }
    assert.equal(stage.prompts.length, 0, "nothing for the builder to fix");
    assert.ok(!moves, "moved as planned");
    for (const number of [3, 4]) {
      const pr = stage.host.prs.made.find(
        (one) => one.branch === `factory/issue-${String(number)}`,
      );
      assert.equal(pr?.state, "OPEN", "not merged");
    }
    // In Review, where no sign shows: the merge's own line says why.
    assert.equal(stage.work.merges.of(3)?.behind, true);
    // Kept for later: nothing a restart of Kobble waits for.
    assert.ok(!stage.work.busy());
    stage.work.stop();
  });
