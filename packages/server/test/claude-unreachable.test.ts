import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  type Claude,
  CLAUDE_UNREACHABLE,
  type RunOptions,
  run,
} from "@software-factory/core";

import {
  BuildRun,
  readRuns,
} from "../src/extensions/factory/builder/build-runs.ts";
import type { BoardCard } from "../src/extensions/factory/builder/decide.ts";
import { Held, Holds } from "../src/extensions/factory/builder/holds.ts";
import { readNote } from "../src/extensions/factory/builder/protocol.ts";
import {
  type BuildCopy,
  builderTurn,
} from "../src/extensions/factory/builder/turn.ts";
import {
  Paused,
  unreachable,
} from "../src/extensions/factory/builder/usage-limit.ts";

import { finishing, withFinish } from "./pretend-finish.ts";

// Claude out of reach after the computer slept (an address lookup that
// failed): the build waits a little and goes on in the same conversation, a
// few times; when the network is still gone, the card pauses and keeps its
// work. Real errors still stop the build.

const LOOKUP = "API Error: Unable to connect to API (ENOTFOUND)";

const CARD: BoardCard = {
  number: 7,
  title: "Export",
  url: "u",
  body: "",
  stage: "doing",
  closed: false,
  agreedInText: true,
  waitsFor: [],
  thread: [],
  pullRequest: null,
  awaitsAnswer: false,
  labels: [],
  stuck: false,
};

async function copy(): Promise<BuildCopy> {
  const path = mkdtempSync(join(tmpdir(), "unreachable-"));
  await run("git", ["-C", path, "init", "--quiet"]);
  return {
    path,
    prepareSharedBranch: () => Promise.resolve(),
    workOnMain: () => Promise.resolve(false),
    heldElsewhere: () => Promise.resolve(null),
    bringInMain: () => Promise.resolve([]),
    clashing: () => Promise.resolve([]),
    abortMerge: () => Promise.resolve(),
  };
}

type Answer = { ok: true; text: string } | { ok: false; error: string };

// A Claude that gives these answers in turn, and keeps what it was asked.
function answering(answers: Answer[]) {
  const asked: RunOptions[] = [];
  const claude: Claude = {
    run: (options) => {
      asked.push(options);
      const answer = answers.shift() ?? { ok: false, error: "no answer left" };
      if (answer.ok) options.onActivity("Reading");
      return Promise.resolve(
        answer.ok
          ? { ok: true, text: answer.text }
          : { ok: false, text: "", error: answer.error },
      );
    },
  };
  return { claude, asked };
}

function turnWith(
  claude: Claude,
  build: BuildCopy,
  waits = [0, 0, 0],
  stopped?: AbortSignal,
) {
  return withFinish(build.path, (tools) =>
    builderTurn({
      claude: finishing(claude),
      tools,
      copy: build,
      card: CARD,
      prompt: "Build it.",
      onActivity: () => {},
      model: undefined,
      timeLimitMs: 60_000,
      host: { originProblem: () => Promise.resolve(null), fileLink: () => "" },
      now: new Date("2026-12-14T22:00:00Z"),
      unreachableWaitsMs: waits,
      conversation: { id: "conversation-7", resume: true },
      ...(stopped ? { stopped } : {}),
    }),
  );
}

test("a build whose run ends with a lookup error goes on in the same conversation", async () => {
  const { claude, asked } = answering([
    { ok: false, error: LOOKUP },
    { ok: true, text: "Built.\nSTATUS: done" },
  ]);
  const result = await turnWith(claude, await copy());
  assert.equal(result.status, "done");
  assert.equal(asked.length, 2);
  assert.deepEqual(
    asked.map((one) => one.session),
    [
      { id: "conversation-7", resume: true },
      { id: "conversation-7", resume: true },
    ],
  );
  assert.match(asked[1]?.prompt ?? "", /connection to Claude was lost/);
  assert.match(asked[1]?.prompt ?? "", /Build it\./);
});

test("a first run that never began is tried again as a new conversation", async () => {
  const { claude, asked } = answering([
    { ok: false, error: LOOKUP },
    { ok: true, text: "Built.\nSTATUS: done" },
  ]);
  const build = await copy();
  const result = await withFinish(build.path, (tools) =>
    builderTurn({
      claude: finishing(claude),
      tools,
      copy: build,
      card: CARD,
      prompt: "Build it.",
      onActivity: () => {},
      model: undefined,
      timeLimitMs: 60_000,
      host: { originProblem: () => Promise.resolve(null), fileLink: () => "" },
      now: new Date(),
      unreachableWaitsMs: [0],
      conversation: { id: "fresh-7", resume: false },
    }),
  );
  assert.equal(result.status, "done");
  assert.deepEqual(
    asked.map((one) => one.session?.resume),
    [false, false],
  );
  assert.match(asked[1]?.prompt ?? "", /approved work/);
  assert.doesNotMatch(asked[1]?.prompt ?? "", /connection to Claude was lost/);
});

test("with the network gone for good the card pauses, and keeps its work", async () => {
  const { claude, asked } = answering(
    Array.from({ length: 10 }, () => ({ ok: false as const, error: LOOKUP })),
  );
  const caught = await turnWith(claude, await copy()).then(
    () => null,
    (error: unknown) => error,
  );
  assert.ok(caught instanceof Paused);
  assert.equal(caught.reason, "claude-unreachable");
  assert.equal(caught.onlyThisCard, true);
  assert.equal(asked.length, 4);
  assert.match(caught.comment(), /Claude could not be reached/);
  assert.equal(readNote(caught.comment()), "paused");
});

// The wait is far longer than the test may take: only the signal ends it.
for (const when of ["during", "before"] as const)
  test(`Stop ${when} the wait ends it at once, and keeps the work`, async () => {
    const { claude, asked } = answering([{ ok: false, error: LOOKUP }]);
    const build = await copy();
    writeFileSync(join(build.path, "done.txt"), "Half done.\n");
    const stop = new AbortController();
    if (when === "before") stop.abort();
    else
      setTimeout(() => {
        stop.abort();
      }, 200);
    const result = await turnWith(claude, build, [3_600_000], stop.signal);
    assert.equal(result.status, "failed");
    assert.equal(asked.length, 1);
    const kept = await run("git", ["-C", build.path, "show", "--name-only"]);
    assert.match(kept, /done\.txt/);
  });

test("Pause during the wait holds the card as paused, not as waiting for Claude", async () => {
  const { claude } = answering([{ ok: false, error: LOOKUP }]);
  const build = await copy();
  const holds = new Holds();
  holds.begin(7);
  const turn = holds.turn(
    7,
    () => false,
    (stopped) => turnWith(claude, build, [3_600_000], stopped),
  );
  setTimeout(() => holds.ask(7, "Paused"), 200);
  await assert.rejects(turn, Held);
});

test("a real error stops the build as before, without waiting", async () => {
  const { claude, asked } = answering([
    { ok: false, error: "API Error: 400 invalid request" },
  ]);
  const result = await turnWith(claude, await copy());
  assert.equal(result.status, "failed");
  assert.equal(asked.length, 1);
});

test("what counts as Claude out of reach", () => {
  for (const error of [
    LOOKUP,
    "getaddrinfo ENOTFOUND api.anthropic.com",
    "getaddrinfo EAI_AGAIN api.anthropic.com",
    "API Error: Connection error.",
    "fetch failed",
    "read ECONNRESET",
  ])
    assert.equal(unreachable(error), true, error);
  for (const error of [
    "spawn claude ENOENT",
    "You've hit your session limit",
    "API Error: 400 invalid request",
    "Claude stopped (exit code 1).",
    undefined,
  ])
    assert.equal(unreachable(error), false, String(error));
});

// The wait is kept in the card's run, apart from the time at work. A pretend
// Claude says what Claude Code says on each try; the clock moves as it does.
type Tried = "failed" | "silent tries, then an answer" | "answer";

async function runOf(tries: Tried[]) {
  const build = await copy();
  let clock = Date.parse("2026-12-14T22:00:00Z");
  const file = join(build.path, ".git", "runs.json");
  const record = new BuildRun(file, 7, () => new Date(clock));
  record.begin("implement");
  const after = (minutes: number) => {
    clock += minutes * 60_000;
  };
  const claude: Claude = {
    run: async (options) => {
      const how = tries.shift() ?? "failed";
      options.onActivity("Getting started");
      after(1);
      if (how !== "answer") options.onActivity(CLAUDE_UNREACHABLE);
      after(3);
      if (how === "failed") {
        options.onActivity("API Error: Connection refused (ECONNREFUSED)");
        options.onActivity("Stopped with an error after 3 min 0 s");
        return {
          ok: false,
          text: "",
          error: "API Error: Connection refused (ECONNREFUSED)",
        };
      }
      options.onAnswer?.();
      // The record closes the wait before the clock moves on.
      await new Promise((next) => setImmediate(next));
      after(2);
      return { ok: true, text: "Built.\nSTATUS: done" };
    },
  };
  await record
    .during("agent", "build", () =>
      withFinish(build.path, (tools) =>
        builderTurn({
          claude: finishing(claude),
          tools,
          copy: build,
          card: CARD,
          prompt: "Build it.",
          onActivity: () => {},
          model: undefined,
          timeLimitMs: 60_000,
          host: {
            originProblem: () => Promise.resolve(null),
            fileLink: () => "",
          },
          now: new Date(clock),
          unreachableWaitsMs: [0, 0, 0],
          conversation: { id: "conversation-7", resume: true },
          during: record.during,
        }),
      ),
    )
    .catch((error: unknown) => {
      assert.ok(error instanceof Paused);
    });
  const parts = readRuns(file)[0]?.steps[0]?.parts ?? [];
  // In minutes from the start of the step.
  const minute = (at = "") =>
    (Date.parse(at) - Date.parse("2026-12-14T22:00:00Z")) / 60_000;
  return parts.map((one) => [one.what, minute(one.at), minute(one.ended)]);
}

test("tries that fail and then one that answers are one wait for Claude", async () => {
  assert.deepEqual(
    await runOf(["failed", "failed", "silent tries, then an answer"]),
    [
      ["agent", 0, 14],
      ["claude", 1, 12],
    ],
  );
});

test("Claude Code's own tries are a wait until Claude answers", async () => {
  assert.deepEqual(await runOf(["silent tries, then an answer"]), [
    ["agent", 0, 6],
    ["claude", 1, 4],
  ]);
});

test("a Claude that never answers is waited for until the session ends", async () => {
  assert.deepEqual(await runOf([]), [
    ["agent", 0, 16],
    ["claude", 1, 16],
  ]);
});

test("a session with no outage keeps no wait", async () => {
  assert.deepEqual(await runOf(["answer"]), [["agent", 0, 6]]);
});
