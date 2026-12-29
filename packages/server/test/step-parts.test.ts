import assert from "node:assert/strict";
import { test } from "node:test";

import type { LineTools } from "../src/extensions/factory/builder/line-tools.ts";
import {
  type During,
  timed,
  untilGoing,
} from "../src/extensions/factory/builder/step-parts.ts";

// What a step of the build line was at is kept: the agents' sessions, the
// commands and the wait for the turn to merge.

function kept() {
  const log: string[] = [];
  const during: During = async (what, name, work) => {
    log.push(`begin ${what} ${name ?? ""}`.trim());
    try {
      return await work();
    } finally {
      log.push(`end ${what}`);
    }
  };
  return { log, during };
}

test("an agent's session and a command are kept as parts", async () => {
  const { log, during } = kept();
  const tools = timed({
    during,
    agent: () => Promise.resolve({ status: "done", text: "" }),
    shell: () => Promise.resolve({ ok: true, output: "" }),
    inMergeTurn: (work) => work(),
  } as Partial<LineTools> as LineTools);
  await tools.agent("go", { id: "a", resume: false });
  await tools.shell?.("/tmp", "npm test");
  assert.deepEqual(log, [
    "begin agent build",
    "end agent",
    "begin command npm test",
    "end command",
  ]);
});

test("a wait ends when the work gets going, not when it is done", async () => {
  const { log, during } = kept();
  let free: () => void = () => undefined;
  const turn = new Promise<void>((done) => {
    free = done;
  });
  const done = untilGoing(during, "merge-turn", async (going) => {
    await turn;
    going();
    await new Promise((next) => setImmediate(next));
    log.push("merged");
  });
  assert.deepEqual(log, ["begin merge-turn"]);
  free();
  await done;
  assert.deepEqual(log, ["begin merge-turn", "end merge-turn", "merged"]);
});

test("work that fails before it gets going ends the wait", async () => {
  const { log, during } = kept();
  await assert.rejects(
    untilGoing(during, "products", () => Promise.reject(new Error("no"))),
  );
  await new Promise((next) => setImmediate(next));
  assert.deepEqual(log, ["begin products", "end products"]);
});

test("an agent's session is handed the step's record for its waits", async () => {
  const { during } = kept();
  let handed: unknown;
  const tools = timed({
    during,
    agent: (_p, _c, _clashes, needs) => {
      handed = needs?.during;
      return Promise.resolve({ status: "done", text: "" });
    },
    inMergeTurn: (work) => work(),
  } as Partial<LineTools> as LineTools);
  await tools.agent("go", { id: "a", resume: false });
  assert.equal(handed, during);
});
