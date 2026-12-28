import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";

import { run } from "@software-factory/core";

import { readRuns } from "../src/extensions/factory/builder/build-runs.ts";
import { githubPullRequests } from "../src/extensions/github/pull-requests.ts";
import type { Cli, Ran } from "../src/github-cli.ts";
import { settled } from "./builder-stage.ts";
import { inReview, lastOf, mainTree } from "./merge-job-stage.ts";
import { mainMoves } from "./merge-stage.ts";

// Cards merged together through GitHub, which first has to work out whether
// the commit just pushed can be merged.

const NOT_MERGEABLE =
  "GraphQL: Pull Request is not mergeable (mergePullRequest)";
const ok = (out: string): Ran => ({ code: 0, out, err: "" });
const no = (err: string): Ran => ({ code: 1, out: "", err });

// What GitHub says, asked how the request stands.
type Seen = "old" | "UNKNOWN" | "MERGEABLE" | "CONFLICTING";

type Script = {
  // One per question, then the last one again; "old" is the commit before.
  seen?: Seen[];
  // Why each merge is refused, in order; after those, it works.
  refused?: string[];
  // Runs before an answer about the request, by its number (from 1).
  asked?: (n: number) => Promise<void>;
};

// Cards 3, 4 and 5 waiting behind card 2, which is being tested; the group
// is merged by GitHub's own code, with a pretend `gh`.
async function group(script: Script = {}) {
  const stage = await inReview({ cards: [2, 3, 4, 5], places: 4 });
  await mainMoves(stage.folder);
  const origin = async (...args: string[]) =>
    (
      await run("git", ["-C", join(stage.folder, "origin.git"), ...args])
    ).trim();
  const made = (number: string) => {
    const pr = stage.host.prs.made.find((one) => one.number === Number(number));
    assert.ok(pr);
    return pr;
  };
  let questions = 0;
  const merges: string[] = [];
  const refused = [...(script.refused ?? [])];
  const seen = [...(script.seen ?? ["MERGEABLE" as const])];
  const answers: Record<string, (args: string[]) => Promise<Ran>> = {
    view: async (args) => {
      await script.asked?.(++questions);
      const state = seen.length > 1 ? seen.shift() : seen[0];
      const head = await origin("rev-parse", made(args[2] ?? "").branch);
      return ok(
        JSON.stringify({
          headRefOid: state === "old" ? "before" : head,
          mergeable: state === "old" ? "MERGEABLE" : state,
        }),
      );
    },
    merge: async (args) => {
      const head = args.at(-1) ?? "";
      merges.push(head);
      const why = refused.shift();
      if (why) return no(why);
      await origin("update-ref", "refs/heads/main", head);
      for (const pr of stage.host.prs.made)
        if (await contains(head, pr.branch)) pr.state = "MERGED";
      return ok("");
    },
  };
  const contains = async (head: string, branch: string) =>
    await origin("merge-base", "--is-ancestor", branch, head).then(
      () => true,
      () => false,
    );
  const cli: Cli = {
    run: (args) => {
      const answer = answers[args[1] ?? ""];
      assert.ok(answer, args.join(" "));
      return answer(args);
    },
    start: () => ({ answer: () => {}, done: Promise.resolve(0) }),
  };
  let time = 0;
  const github = githubPullRequests(cli, "o/r", Date.now, {
    now: () => time,
    pause: (ms) => {
      time += ms;
      return Promise.resolve();
    },
  });
  const together = stage.host.codeHost.together;
  together.merge = github.together?.merge ?? together.merge;

  const held = stage.gates.close("tests");
  stage.work.merges.add(2, true);
  await held;
  for (const number of [3, 4, 5]) stage.work.merges.add(number, true);
  const through = async () => {
    stage.gates.open("tests");
    await settled(stage.work);
  };
  const mergeNotes = () =>
    readRuns(stage.runs)
      .filter((one) => one.card === 3 && one.merge)
      .flatMap((one) => one.steps)
      .filter((one) => one.step === "merge")
      .map((one) => one.note);
  const stages = () => [3, 4, 5].map((n) => stage.kept.get(n)?.stage);
  return {
    ...stage,
    merges,
    origin,
    through,
    mergeNotes,
    stages,
    time: () => time,
  };
}

const DONE = ["done", "done", "done"];

test("GitHub does not know yet, then says yes: merged once, tested once", async () => {
  const stage = await group({ seen: ["old", "UNKNOWN", "MERGEABLE"] });
  await stage.through();

  assert.deepEqual(stage.stages(), DONE);
  assert.equal(stage.merges.length, 1);
  assert.equal(stage.trees.length, 2, "card 2, then the three together");
  assert.equal(await mainTree(stage.folder), stage.trees[1]);
});

test("the first merge is refused as not mergeable, the second works", async () => {
  const stage = await group({ refused: [NOT_MERGEABLE] });
  await stage.through();

  assert.deepEqual(stage.stages(), DONE);
  assert.equal(stage.merges.length, 2);
  assert.equal(stage.trees.length, 2);
  assert.equal(await mainTree(stage.folder), stage.trees[1]);
});

test("a real clash ends at once: the branch is back, the run says why", async () => {
  const stage = await group({
    seen: ["CONFLICTING"],
    refused: [NOT_MERGEABLE],
  });
  const tested = stage.gates.close("tests");
  stage.gates.open("tests");
  await tested;
  const was = await stage.origin("rev-parse", "factory/issue-5");
  const alone = stage.gates.close("merge");
  stage.gates.open("tests");
  await alone;

  assert.equal(stage.merges.length, 1);
  assert.equal(stage.time(), 0, "not waited on");
  assert.equal(await stage.origin("rev-parse", "factory/issue-5"), was);
  assert.match(
    stage.mergeNotes()[0] ?? "",
    /did not merge them \(Pull Request is not mergeable\)$/,
  );
  stage.gates.open("merge");
  await settled(stage.work);
});

test("another refusal is not waited on", async () => {
  const stage = await group({
    refused: ["GraphQL: Resource not accessible (mergePullRequest)"],
  });
  await stage.through();

  assert.equal(stage.merges.length, 1);
  assert.match(stage.mergeNotes()[0] ?? "", /Resource not accessible/);
  assert.deepEqual(stage.stages(), DONE, "each alone");
});

test("a branch rule is not waited on, and is said in one sentence", async () => {
  const stage = await group({
    refused: [
      "X Pull request o/r#5 is not mergeable: the base branch policy prohibits the merge.\n" +
        "To have the pull request merged after all the requirements have been met, add the `--auto` flag.",
    ],
  });
  await stage.through();

  assert.equal(stage.merges.length, 1);
  assert.equal(stage.time(), 0);
  assert.match(
    stage.mergeNotes()[0] ?? "",
    /did not merge them \(the base branch policy prohibits the merge\)$/,
  );
});

test("still not mergeable after about two minutes: they go one by one", async () => {
  const stage = await group({
    refused: Array.from({ length: 100 }, () => NOT_MERGEABLE),
  });
  await stage.through();

  assert.ok(stage.merges.length > 2);
  assert.ok(stage.time() >= 120_000 && stage.time() < 130_000);
  assert.deepEqual(stage.stages(), DONE);
  assert.match(stage.mergeNotes()[0] ?? "", /not mergeable/);
});

test("main moves during the wait: only a tested state reaches it", async () => {
  let folder = "";
  const stage = await group({
    seen: ["UNKNOWN", "UNKNOWN", "MERGEABLE"],
    asked: async (n) => {
      if (n === 2) await mainMoves(folder);
    },
  });
  folder = stage.folder;
  await stage.through();

  assert.deepEqual(stage.stages(), DONE);
  assert.equal(stage.trees.length, 3, "tested again from the newest main");
  assert.equal(stage.merges.length, 1, "never the state before main moved");
  assert.equal(await mainTree(stage.folder), stage.trees[2]);
});

test("Stop during the wait: that card is left out, nothing was merged with it", async () => {
  let stop = () => {};
  const phases: (string | undefined)[] = [];
  const stage = await group({
    seen: ["UNKNOWN", "MERGEABLE"],
    asked: (n) => {
      if (n === 1) stop();
      return Promise.resolve();
    },
  });
  stop = () => {
    phases.push(stage.work.merges.of(4)?.phase);
    stage.work.merges.stop(4, "The test is done");
  };
  await stage.through();

  assert.deepEqual(phases, ["host"]);
  assert.equal(stage.kept.get(4)?.stage, "review");
  assert.match(lastOf(stage.kept.get(4)), /Stopped, as you asked/);
  assert.equal(stage.kept.get(3)?.stage, "done");
  assert.equal(stage.kept.get(5)?.stage, "done");
  assert.ok(!(await stage.origin("ls-tree", "-r", "main")).includes("HELLO-4"));
});
