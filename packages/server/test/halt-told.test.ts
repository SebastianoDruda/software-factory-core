import assert from "node:assert/strict";
import { test } from "node:test";

import type { Claude } from "@software-factory/core";

import type { BoardCard } from "../src/extensions/factory/builder/decide.ts";
import {
  halt,
  haltComment,
  readHalt,
} from "../src/extensions/factory/builder/halt-note.ts";
import { withTold } from "../src/extensions/factory/builder/halt-told.ts";

// Why a merge stopped, read out of its log once by Mimic, and kept on the card.

const told = {
  headline: "It works, but it won't go in",
  means: "The computer cut the tests off -->",
  advice: "Merge again.",
  change: "",
};
const card = (...bodies: string[]) =>
  ({
    title: "Opening hours",
    thread: bodies.map((body) => ({ body, at: "2026-01-02" })),
  }) as unknown as BoardCard;
const red = halt("tests", "merge", "Killed: 9");

function answering(text: string | null) {
  const prompts: string[] = [];
  const claude = {
    run: ({ prompt }: { prompt: string }) => {
      prompts.push(prompt);
      return text === null
        ? Promise.reject(new Error("no Claude"))
        : Promise.resolve({ ok: true, text });
    },
  } as unknown as Claude;
  return { claude, prompts };
}

test("the log and the stops before it are read, and the words stay on the card", async () => {
  const { claude, prompts } = answering(`Here:\n${JSON.stringify(told)}`);
  const one = await withTold(claude, ".", card(haltComment(red)), red);
  assert.deepEqual(one.told, told);
  assert.match(
    prompts[0] ?? "",
    /It stopped before:[\s\S]*The log now:\n\nKilled: 9/,
  );
  const body = haltComment(one);
  assert.deepEqual(readHalt(body), one);
  assert.match(body, /The computer cut the tests off/);
});

test("without an answer, or for a stop that says it all, the fixed sentence stays", async () => {
  for (const text of [null, "no JSON", "{}"])
    assert.deepEqual(
      await withTold(answering(text).claude, ".", card(), red),
      red,
    );
  const { claude, prompts } = answering(JSON.stringify(told));
  const moved = halt("moved", "merge", "main moved");
  assert.deepEqual(await withTold(claude, ".", card(), moved), moved);
  assert.deepEqual(prompts, []);
});
