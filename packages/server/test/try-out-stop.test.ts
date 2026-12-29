import assert from "node:assert/strict";
import { test } from "node:test";

import { tryOutRoutes } from "../src/extensions/signals/try-out-routes.ts";
import type { WorkPlug } from "../src/plugs/work.ts";
import { autoStage, clearBug, over, type Stage } from "./auto-stage.ts";
import { tryOutOf } from "./try-out-fixture.ts";

// Stop on the line on top of Signals ends every try-out it names, also those
// somebody started by hand.

const two = () => autoStage({ groups: [clearBug(), clearBug({ id: "G-2" })] });

// Sieve's try-outs go on until they are interrupted.
function holding(stage: Stage): () => number {
  const releases: (() => void)[] = [];
  let runs = 0;
  stage.host.claude.run = () => {
    runs++;
    return new Promise((done) => {
      releases.push(() => {
        done({ ok: false, text: "", error: "interrupted" });
      });
    });
  };
  stage.host.claude.interrupt = () => {
    releases.shift()?.();
    return true;
  };
  return () => runs;
}

const press = async (stage: Stage, id: string) => {
  const routes = tryOutRoutes(stage.host, stage.tries, stage.auto);
  await routes["POST /api/kobble/signals/group/tryout"]?.(
    { group: id },
    new URL("http://localhost"),
  );
};

const soon = () => new Promise((done) => setTimeout(done, 20));

test("Stop ends a try-out started by hand, and the one waiting never starts", async () => {
  const before = tryOutOf("not-seen");
  const stage = autoStage({
    groups: [clearBug(), clearBug({ id: "G-2", tryOut: before })],
  });
  const runs = holding(stage);
  await press(stage, "G-1");
  await press(stage, "G-2");
  await soon();
  stage.auto.stop();
  await over(stage);
  assert.equal(stage.thing("G-1")?.tryOut, null);
  assert.deepEqual(stage.thing("G-2")?.tryOut, before);
  assert.equal(stage.auto.view().now, null);
  assert.equal(runs(), 1);
});

test(
  "Stop lets go at once of bugs that wait for Bolt, and one asked again is tried once",
  // Far under the wait before the next look at the builder.
  { timeout: 5000 },
  async () => {
    const stage = two();
    const work = stage.host.plug("work") as WorkPlug;
    work.busy = () => true;
    await press(stage, "G-1");
    await press(stage, "G-2");
    stage.auto.stop();
    assert.equal(stage.thing("G-1")?.tryOut, null);
    assert.equal(stage.thing("G-2")?.tryOut, null);
    await over(stage);
    assert.equal(stage.runs.length, 0);

    await press(stage, "G-1");
    stage.auto.stop();
    work.busy = () => false;
    await press(stage, "G-1");
    await over(stage);
    assert.equal(stage.runs.length, 1);
    assert.equal(stage.thing("G-1")?.tryOut?.state, "seen");
  },
);

test("Stop still ends a try-out Signals started by itself", async () => {
  const stage = autoStage();
  const runs = holding(stage);
  stage.auto.switch({ sortAndPlan: true, fixBugs: false });
  stage.auto.start();
  await soon();
  assert.equal(stage.thing()?.tryOut?.state, "running");
  stage.auto.stop();
  await over(stage);
  assert.equal(stage.thing()?.tryOut, null);
  assert.equal(runs(), 1);
  stage.auto.close();
});

test("switching Sort and plan off leaves a try-out started by hand running", async () => {
  const stage = autoStage();
  stage.auto.switch({ sortAndPlan: true, fixBugs: false });
  stage.auto.start();
  await over(stage);
  // Signals tried it once itself; now somebody asks again.
  const runs = holding(stage);
  await press(stage, "G-1");
  await soon();
  stage.auto.switch({ sortAndPlan: false, fixBugs: false });
  await soon();
  assert.equal(stage.thing()?.tryOut?.state, "running");
  assert.equal(runs(), 1);
  stage.auto.stop();
  await over(stage);
  stage.auto.close();
});
