import assert from "node:assert/strict";
import { test } from "node:test";
import { Refused } from "../src/refused.ts";
import { onMain } from "./merge-stage.ts";
import { callTool } from "./pretend-finish.ts";
import { readNote } from "../src/extensions/factory/builder/protocol.ts";
import {
  OPEN,
  PERSON,
  DONE,
  PAGE_LINES,
  staged,
  over,
  started,
} from "./open-lines-stage.ts";

// Run the checks: Mimic tries what is still open on a card in Review, on this
// computer, without building anything again, and what the page then says.

test("the open lines are tried and merged into the page, nothing else changes", async () => {
  const stage = await staged();
  // Also with Auto-merge on, this run never merges.
  stage.jobs.options.mergeOnGreen = () => true;
  const before = stage.kept.get(2)?.comments.length ?? 0;
  await stage.press("", { number: 2 });
  await over(stage.work);

  assert.equal(stage.kept.get(2)?.stage, "review");
  assert.ok(!(await onMain(stage.folder, "app/HELLO-2.md")));
  assert.equal(stage.prompts.length, 1);
  assert.match(stage.prompts[0] ?? "", /Try only the open lines/);
  const done = stage.lineOf(DONE);
  assert.deepEqual(done, PAGE_LINES[0]);
  const open = stage.lineOf(OPEN);
  assert.ok(open);
  assert.equal(open.result, "works");
  assert.equal(open.body, "Saved it, and it opened.");
  assert.equal(open.seen?.by, "mimic");
  assert.equal(open.seen.computer, "This computer");
  assert.match(open.seen.commit ?? "", /^[0-9a-f]{7}$/);
  assert.equal(open.seen.changed, undefined);
  const person = stage.lineOf(PERSON);
  assert.ok(person);
  assert.equal(person.result, "untried");
  assert.equal(person.person, true);
  const note = stage.kept.get(2)?.comments.at(-1)?.body ?? "";
  // Only the line that was tried says where.
  assert.equal(note.match(/Tried by Mimic/g)?.length, 1);
  assert.equal(stage.reviewed().word, "needs you");
  assert.equal(stage.reviewed().say, "Try it in Safari.");
  assert.ok((stage.kept.get(2)?.comments.length ?? 0) > before);
  assert.equal(stage.work.openLines.of(2), null);
});

test("the owner's own result is marked as theirs, and the last one makes it work", async () => {
  const stage = await staged();
  await stage.press("", { number: 2 });
  await over(stage.work);
  await assert.rejects(
    async () => stage.press("/result", { number: 2, line: DONE, works: true }),
    Refused,
  );
  await stage.press("/result", { number: 2, line: PERSON, works: true });
  const person = stage.lineOf(PERSON);
  assert.ok(person);
  assert.equal(person.result, "works");
  assert.equal(person.seen?.by, "owner");
  assert.equal(stage.reviewed().word, "works");
});

test("a result of the owner's that does not work makes the card broken", async () => {
  const stage = await staged();
  await stage.press("", { number: 2 });
  await over(stage.work);
  await stage.press("/result", { number: 2, line: PERSON, works: false });
  assert.equal(stage.lineOf(PERSON)?.result, "failed");
  assert.equal(stage.reviewed().word, "broken");
});

test("Stop keeps what was seen before it", async () => {
  let open = () => {};
  const waits = new Promise<void>((done) => (open = done));
  let told = false;
  const stage = await staged(PAGE_LINES, async (options) => {
    await callTool(options, "result", { line: 1, result: "works", saw: "Ok." });
    told = true;
    await waits;
    return "Cut off.";
  });
  await stage.press("", { number: 2 });
  await started(() => told);
  await stage.press("/stop", { number: 2 });
  open();
  await over(stage.work);

  assert.equal(stage.lineOf(OPEN)?.result, "works");
  assert.equal(stage.lineOf(PERSON)?.result, "partly");
  assert.equal(stage.reviewed().word, "needs you");
  assert.equal(stage.kept.get(2)?.stage, "review");
  assert.equal(stage.work.openLines.of(2), null);
});

test("Stop while the copy is made starts no session", async () => {
  const stage = await staged();
  const make = stage.jobs.options.openCopies;
  assert.ok(make);
  stage.jobs.options.openCopies = async (...args) => {
    const copy = await make(...args);
    await stage.press("/stop", { number: 2 });
    return copy;
  };
  await stage.press("", { number: 2 });
  await over(stage.work);

  assert.equal(stage.prompts.length, 0);
  assert.deepEqual(stage.reviewed().page.lines, PAGE_LINES);
  assert.match(
    stage.kept.get(2)?.comments.at(-1)?.body ?? "",
    /before Mimic had seen a line/,
  );
});

test("a run that dies, and a line Mimic leaves out, keep what was there", async () => {
  const stage = await staged(PAGE_LINES, () =>
    Promise.reject(new Error("the session broke")),
  );
  await stage.press("", { number: 2 });
  await over(stage.work);
  assert.deepEqual(stage.reviewed().page.lines, PAGE_LINES);
  assert.equal(stage.reviewed().word, "needs you");
  assert.match(
    stage.kept.get(2)?.comments.at(-1)?.body ?? "",
    /could not finish/,
  );
});

test("Stop ends the run at once while Claude cannot be reached", async () => {
  let tries = 0;
  let cut = false;
  const stage = await staged(PAGE_LINES, async (options) => {
    await callTool(options, "result", { line: 1, result: "works", saw: "Ok." });
    return "";
  });
  // Mimic tells of a line, then Claude is out of reach.
  const { claude } = stage.jobs.options;
  assert.ok(claude);
  const run = claude.run.bind(claude);
  claude.run = async (options) => {
    tries += 1;
    await run(options);
    cut = true;
    return { ok: false, text: "", error: "fetch failed" };
  };
  await stage.press("", { number: 2 });
  await started(() => cut);
  await stage.press("/stop", { number: 2 });
  // With the normal waits, the first of them 30 s.
  const at = performance.now();
  await over(stage.work);
  assert.ok(performance.now() - at < 25_000, "the wait was waited out");

  assert.equal(tries, 1);
  assert.equal(stage.lineOf(OPEN)?.result, "works");
  assert.equal(stage.work.openLines.of(2), null);
  assert.equal(stage.kept.get(2)?.stage, "review");
  const notes = stage.kept.get(2)?.comments.map((one) => one.body) ?? [];
  assert.ok(!notes.some((body) => readNote(body) === "paused"));
  assert.match(notes.at(-1) ?? "", /Stopped, as you asked/);
});
