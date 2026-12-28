import assert from "node:assert/strict";
import { test } from "node:test";

import { readRuns } from "../src/extensions/factory/builder/build-runs.ts";
import { buildHistory } from "../src/extensions/factory/builder/run-history.ts";
import { runDigest } from "../src/extensions/factory/looking-back/traces.ts";
import type { MergeQueue } from "../src/extensions/factory/builder/merge-queue.ts";
import { project, settled, setUp } from "./builder-stage.ts";
import { lastOf, notesOf } from "./merge-job-stage.ts";
import {
  aCard,
  mainMoves,
  merging,
  onMain,
  writesHello,
} from "./merge-stage.ts";

// A card that merges by itself, built while main moved on, is handed to the
// merge queue while still in In progress: it merges there, and however the
// job ends there it is never built again.

// Cards built with Auto-merge on, main moving during the first build's tests.
async function handedOff(
  cards: number[] = [2],
  also: (testRun: number, folder: string) => Promise<void> = () =>
    Promise.resolve(),
) {
  const { copy, folder } = await project();
  const kept = aCard(...cards);
  const { claude, prompts } = writesHello();
  let runs = 0;
  const stage = setUp(kept, claude, copy, [], 1, {
    codeHost: merging(folder).codeHost,
    mergeOnGreen: () => true,
    shell: async (cwd, command) => {
      if (command !== "npm test") return { ok: true, output: "" };
      if (++runs === 1) await mainMoves(folder);
      else await also(runs, cwd);
      return { ok: true, output: "" };
    },
  });
  return { ...stage, kept, folder, prompts };
}

// Told of each job as it is put in line.
function onAdd(queue: MergeQueue, then: (number: number) => void) {
  const add = queue.add.bind(queue);
  queue.add = (number, merge) => {
    const added = add(number, merge);
    then(number);
    return added;
  };
}

test("main moved under a build that merges by itself: merged by a merge job", async () => {
  const stage = await handedOff();
  const added: number[] = [];
  onAdd(stage.work.merges, (number) => added.push(number));
  stage.work.switch("build", true, "by the test");
  await settled(stage.work);

  assert.deepEqual(added, [2]);
  assert.equal(stage.kept.get(2)?.stage, "done");
  assert.ok(await onMain(stage.folder, "app/HELLO-2.md"));
});

// Its last step passed without merging: read later (History, looking back),
// the merge job must not look like the card done twice.
test("a handed-off card's runs say it was not merged yet, and are no second try", async () => {
  const stage = await handedOff();
  stage.work.switch("build", true, "by the test");
  await settled(stage.work);

  const [build, merge, ...more] = readRuns(stage.runs);
  assert.equal(more.length, 0);
  const handedOn = build?.steps.at(-1);
  assert.equal(handedOn?.step, "checks");
  assert.match(
    handedOn.note ?? "",
    /^Not merged yet: all tests run in the merge line/,
  );
  assert.equal(merge?.merge, true);
  assert.equal(merge.retryOf, undefined);
  const [shown] = buildHistory(
    readRuns(stage.runs),
    new URLSearchParams(),
  ).runs;
  assert.equal(shown?.merge, true);
  const digest = runDigest(merge, [], []);
  assert.match(digest, /A merge job .* not the card built again/);
});

// What the card says and where it is once a handed-off merge was stopped.
async function assertStopped(
  stage: Awaited<ReturnType<typeof handedOff>>,
  number: number,
) {
  const card = stage.kept.get(number);
  assert.equal(card?.stage, "review", lastOf(card));
  assert.equal(notesOf(card).at(-1), "held");
  assert.match(lastOf(card), /Stopped, as you asked/);
  assert.ok(!(await onMain(stage.folder, `app/HELLO-${String(number)}.md`)));
  assert.equal(stage.work.merges.of(number), null);
}

test("Stop as the card is handed over: Review, nothing merged or built again", async () => {
  const stage = await handedOff();
  onAdd(stage.work.merges, (number) => {
    stage.work.merges.stop(number, "The test is done");
  });
  stage.work.switch("build", true, "by the test");
  await settled(stage.work);

  await assertStopped(stage, 2);
  assert.equal(stage.prompts.length, 2, "built and tried once");
});

test("Stop while the card waits behind another merge: Review, not built again", async () => {
  let release = () => {};
  const held = new Promise<void>((done) => {
    release = done;
  });
  let firsts = 0;
  // Card 2's merge job waits in its tests until card 3 is in line behind it.
  const stage = await handedOff([2, 3], async (_run, cwd) => {
    if (/card-2\b/.test(cwd) && ++firsts === 1) await held;
  });
  onAdd(stage.work.merges, (number) => {
    if (number !== 3) return;
    assert.equal(stage.work.merges.of(3)?.after, 2);
    stage.work.merges.stop(3, "The test is done");
    release();
  });
  stage.work.switch("build", true, "by the test");
  await settled(stage.work);

  assert.equal(stage.kept.get(2)?.stage, "done");
  await assertStopped(stage, 3);
});

test("a handed-off merge that stops on an error: Review, saying why", async () => {
  const stage = await handedOff([2], (run) => {
    if (run === 2) throw new Error("the runner broke");
    return Promise.resolve();
  });
  stage.work.switch("build", true, "by the test");
  await settled(stage.work);

  const card = stage.kept.get(2);
  assert.equal(card?.stage, "review", lastOf(card));
  assert.match(
    lastOf(card),
    /Not merged yet: something went wrong.*the runner broke/s,
  );
  assert.equal(stage.prompts.length, 2);
});
