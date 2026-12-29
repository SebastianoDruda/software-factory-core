import assert from "node:assert/strict";
import { test } from "node:test";
import { run } from "@software-factory/core";
import { Jobs } from "../src/extensions/factory/builder/jobs.ts";
import { BoardWork } from "../src/extensions/factory/builder/board-work.ts";
import {
  readStatus,
  tryingElsewhere,
} from "../src/extensions/factory/builder/build-status.ts";
import { readPage } from "../src/extensions/factory/builder/page.ts";
import { markComment } from "../src/extensions/factory/builder/protocol.ts";
import { withRunResults } from "../src/extensions/factory/builder/review-note.ts";
import { targetsOf } from "../src/extensions/factory/builder/open-lines.ts";
import { withLineMarks } from "../src/extensions/factory/builder/page-tools.ts";
import {
  notWhileTrying,
  openLinesRoutes,
} from "../src/extensions/factory/open-lines-routes.ts";
import type { Route } from "../src/http.ts";
import type { PageLine } from "../src/page-view.ts";
import { Refused } from "../src/refused.ts";
import { callTool } from "./pretend-finish.ts";
import {
  OPEN,
  PERSON,
  PAGE_LINES,
  elsewhere,
  mimic,
  staged,
  over,
  started,
} from "./open-lines-stage.ts";

// Run the checks as a job: after a restart, pressed twice, beside a merge and
// other computers, and what a line needs.

test("a restart in the middle: it carries on, and keeps what it saw", async () => {
  let calls = 0;
  let told = false;
  const stage = await staged(PAGE_LINES, async (options) => {
    calls++;
    if (calls === 1) {
      await callTool(options, "result", {
        line: 1,
        result: "works",
        saw: "A.",
      });
      told = true;
      await new Promise(() => {});
    }
    // Only what is left: the other line, numbered first now.
    await callTool(options, "result", { line: 1, result: "failed", saw: "B." });
    return "Looked.\nSTATUS: back";
  });
  await stage.press("", { number: 2 });
  await started(() => told);
  const work = stage.restart();
  assert.ok(work.openLines.of(2), "the job was kept");
  await over(work);

  assert.equal(stage.lineOf(OPEN)?.result, "works");
  assert.equal(stage.lineOf(PERSON)?.result, "failed");
  assert.equal(stage.reviewed().word, "broken");
});

test("pressed twice starts one; Merge and Ask for a change are refused meanwhile", async () => {
  const stage = await staged();
  const open = stage.hold();
  await stage.press("", { number: 2 });
  await stage.press("", { number: 2 });
  await started(() => stage.prompts.length > 0);
  const nothing: Route = () => ({});
  const guarded = notWhileTrying(
    {
      "POST /api/kobble/factory/merge": nothing,
      "POST /api/kobble/factory/change": nothing,
    },
    (n) => stage.work.openLines.has(n),
  );
  for (const route of Object.values(guarded))
    await assert.rejects(
      async () => route({ number: 2 }, new URL("https://x/")),
      /stop that first/,
    );
  open();
  await over(stage.work);
  assert.equal(stage.prompts.length, 1);
});

test("refused while the card is merged", async () => {
  const stage = await staged();
  const reached = stage.gates.close("merge");
  stage.work.merges.add(2, true);
  await reached;
  await assert.rejects(async () => stage.press("", { number: 2 }), /merged/);
  stage.gates.open("merge");
  await over(stage.work);
  assert.equal(stage.prompts.length, 0);
});

test("with the places full it waits its turn", async () => {
  const stage = await staged(PAGE_LINES, mimic, { cards: [2, 3], places: 1 });
  const open = stage.hold();
  await stage.press("", { number: 2 });
  await stage.press("", { number: 3 });
  assert.equal(stage.work.openLines.of(2)?.phase, "running");
  assert.equal(stage.work.openLines.of(3)?.phase, "waiting");
  await started(() => stage.prompts.length === 1);
  open();
  await over(stage.work);
  assert.equal(stage.lineOf(OPEN, 3)?.result, "works");
});

test("a newer commit meanwhile: the page says which one was tried", async () => {
  const stage = await staged();
  const open = stage.hold();
  await stage.press("", { number: 2 });
  await started(() => stage.prompts.length > 0);
  const git = (...args: string[]) => run("git", ["-C", stage.project, ...args]);
  await git("fetch", "--quiet", "origin");
  const tree = await git("rev-parse", "origin/factory/issue-2^{tree}");
  const newer = await git(
    "commit-tree",
    tree.trim(),
    "-p",
    "origin/factory/issue-2",
    "-m",
    "More",
  );
  await git(
    "push",
    "--quiet",
    "--no-verify",
    "origin",
    `${newer.trim()}:refs/heads/factory/issue-2`,
  );
  open();
  await over(stage.work);
  assert.equal(stage.lineOf(OPEN)?.seen?.changed, true);
});

test("a line that needs another kind of computer is not tried here", async () => {
  const lines: PageLine[] = [
    { result: "untried", text: OPEN, body: "", needs: elsewhere },
  ];
  const stage = await staged(lines);
  await assert.rejects(
    async () => stage.press("", { number: 2 }),
    /can be tried on this computer/,
  );
  const page = { title: null, intro: "", lines, after: "" };
  assert.deepEqual(targetsOf(page, elsewhere), [OPEN]);
});

test("another computer has the card: the run is refused", async () => {
  const stage = await staged();
  const routes = openLinesRoutes(() => ({
    cards: stage.board.cards,
    openLines: {
      queue: stage.work.openLines,
      me: "me",
      computer: "This computer",
    },
    merging: () => false,
    take: () => Promise.reject(new Refused("Card #2 is built on Ada's Mac.")),
  }));
  await assert.rejects(
    async () =>
      routes["POST /api/kobble/factory/open-lines"]?.(
        { number: 2 },
        new URL("https://x/"),
      ),
    /Ada's Mac/,
  );
  assert.equal(stage.work.openLines.of(2), null);
});

test("other computers see that Mimic tries it, while it does", async () => {
  const stage = await staged();
  const jobs = new Jobs({
    ...stage.jobs.options,
    builder: "here",
    computer: () => "Ada's Mac",
  });
  const work = new BoardWork({
    cards: stage.board.cards,
    pullRequests: stage.host.codeHost,
    jobs,
    onChange: () => undefined,
  });
  const open = stage.hold();
  const statuses = () =>
    (stage.kept.get(2)?.comments ?? []).flatMap(
      (one) => readStatus(one.body) ?? [],
    );
  work.openLines.add(2, [OPEN]);
  await jobs.status.settled();
  assert.deepEqual(tryingElsewhere(statuses(), "there", new Date()), {
    computer: "Ada's Mac",
    count: 1,
  });
  assert.equal(tryingElsewhere(statuses(), "here", new Date()), null);
  await started(() => stage.prompts.length > 0);
  open();
  await over(work);
  await started(
    () => tryingElsewhere(statuses(), "there", new Date()) === null,
  );
});

test("an old page has no needs: every open line is tried", () => {
  const page = readPage("- [ ] One\n- [~] Two\n- [x] Three");
  assert.deepEqual(targetsOf(page, "linux"), ["One", "Two"]);
});

test("what a line needs is read from its mark and never shown", () => {
  const page = readPage(
    withLineMarks("- [ ] One\n\n  Why not.\n- [ ] Two", [
      { line: "One", needs: "mac" },
      { line: "Two", for_person: true },
    ]),
  );
  assert.equal(page.lines[0]?.needs, "mac");
  assert.equal(page.lines[0].body, "Why not.");
  assert.equal(page.lines[1]?.person, true);
  assert.equal(page.lines[1].body, "");
});

test("a run's results stay on the page a merge writes from the branch", async () => {
  const stage = await staged();
  await stage.press("", { number: 2 });
  await over(stage.work);
  const thread = stage.kept.get(2)?.comments ?? [];
  const branch = { title: null, intro: "", lines: PAGE_LINES, after: "" };
  const kept = withRunResults(branch, thread);
  assert.equal(kept.page.lines[1]?.result, "works");
  assert.equal(kept.word, "needs you");
  // Built again since: the new page stands as it is.
  const again = [...thread, { body: markComment("Started.", "started") }];
  assert.deepEqual(withRunResults(branch, again).page, branch);
});
