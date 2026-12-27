import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { group, setup, tryOutOf } from "./try-out-fixture.ts";

test("Stop takes a waiting one out of the line and ends one at work, each showing what it showed before", async () => {
  const sessions: string[] = [];
  const stopping = setup({
    groups: [group(), group({ id: "G-2" })],
    interrupt: (session) => {
      sessions.push(session);
      release();
      return true;
    },
    run: async () => {
      await held;
      throw new Error("interrupted");
    },
  });
  let release: () => void = () => undefined;
  const held = new Promise<void>((done) => {
    release = done;
  });
  stopping.tries.start("G-1");
  stopping.tries.start("G-2");
  await new Promise((done) => setTimeout(done, 20));
  stopping.tries.stop("G-2");
  assert.equal(stopping.thing("G-2")?.tryOut, null);
  stopping.tries.stop("G-1");
  await stopping.tries.settled();
  assert.equal(sessions.length, 1);
  assert.equal(stopping.thing("G-1")?.tryOut, null);
  assert.equal(stopping.runs.length, 1);

  // Asked again after a result, Stop gives the result back.
  const again = setup({ busy: () => true });
  again.tries.start("G-1");
  again.tries.stop("G-1");
  await again.tries.settled();
  assert.equal(again.thing()?.tryOut, null);
});

test("at the time limit, Sieve is asked once for what it has", async () => {
  const { tries, runs, thing } = setup({
    limitMs: 1234,
    run: (run) => {
      if (!run.session?.resume) {
        run.onActivity("Time limit reached, stopping Claude");
        return Promise.reject(new Error("Claude stopped"));
      }
      return Promise.resolve(
        JSON.stringify({ result: "not-seen", tried: ["Went round twice"] }),
      );
    },
  });
  tries.start("G-1");
  await tries.settled();
  const [first, second] = runs;
  assert.equal(runs.length, 2);
  assert.ok(first?.session && second?.session);
  assert.equal(first.timeLimitMs, 1234);
  assert.equal(second.session.resume, true);
  assert.equal(second.session.id, first.session.id);
  assert.match(second.prompt, /Time is up/);
  assert.equal(thing()?.tryOut?.state, "not-seen");
  assert.deepEqual(thing()?.tryOut?.tried, ["Went round twice"]);
});

test("a bug found on the way becomes a signal only when the team adds it", async () => {
  const { tries, reported, thing } = setup();
  tries.start("G-1");
  await tries.settled();
  assert.equal(reported.length, 0);
  const signal = tries.add("G-1", "O-1");
  assert.equal(signal.type, "bug");
  assert.equal(signal.source, "note");
  assert.equal(signal.foundBy, "sieve");
  assert.match(signal.text, /The total ignores the discount/);
  assert.match(signal.text, /Found by Sieve/);
  assert.equal(thing()?.tryOut?.others[0]?.added, true);
  assert.throws(() => tries.add("G-1", "O-1"), /added already/);
  assert.throws(() => tries.add("G-1", "O-7"), /no such bug/);
});

test("a try-out left waiting when the factory stopped shows nothing", () => {
  const { tries, thing } = setup({
    groups: [group({ tryOut: { ...tryOutOf("not-seen"), state: "waiting" } })],
  });
  tries.recover();
  assert.equal(thing()?.tryOut, null);
});

test("a try-out left running when the factory stopped says so", () => {
  const { tries, thing } = setup({
    groups: [group({ tryOut: { ...tryOutOf("not-seen"), state: "running" } })],
  });
  tries.recover();
  assert.equal(thing()?.tryOut?.state, "could-not");
  assert.match(thing()?.tryOut?.why ?? "", /factory stopped/);
});

test("the picture folder of a try-out is emptied when it is tried again", async () => {
  const { tries, store, thing } = setup({
    run: (_run, copy) => {
      writeFileSync(join(copy.shots, "before.png"), "x");
      return Promise.resolve(
        JSON.stringify({
          result: "not-seen",
          tried: ["Tried"],
          pictures: ["before.png"],
        }),
      );
    },
  });
  const folder = join(store.root, "signals", "tryouts", "G-1");
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "old.png"), "old");
  tries.start("G-1");
  await tries.settled();
  assert.deepEqual(thing()?.tryOut?.pictures, ["before.png"]);
  assert.equal(existsSync(join(folder, "old.png")), false);
  assert.equal(readFileSync(join(folder, "before.png"), "utf8"), "x");
});
