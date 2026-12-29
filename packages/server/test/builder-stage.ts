import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  type Claude,
  defineKit,
  type RunOptions,
  run,
  Workspace,
} from "@software-factory/core";

import type { Stage } from "../src/api.ts";
import { closeCutRuns } from "../src/extensions/factory/builder/close-cut.ts";
import { finishing } from "./pretend-finish.ts";
import {
  BoardWork,
  type BoardWorkOptions,
} from "../src/extensions/factory/builder/board-work.ts";
import {
  Jobs,
  type JobsOptions,
} from "../src/extensions/factory/builder/jobs.ts";
import { cardCopyName } from "../src/extensions/factory/builder/card-folders.ts";
import { nothingIsStarted } from "../src/program-folders.ts";
import type { Message } from "../src/code-host.ts";
import { type CodeHost } from "../src/code-host.ts";
import { githubCodeHost } from "../src/extensions/github/code-host.ts";
import type { PullRequest } from "../src/code-host.ts";
import { realCli } from "../src/github-cli.ts";
import {
  type Card,
  type Cards,
  planOf,
  STUCK_LABEL,
  withPlan,
} from "../src/cards/cards.ts";

// The builder and the coach working a board: GitHub's board and pull
// requests are stand-ins that remember what they were told, Claude Code is
// a pretend one, the checks a pretend shell; the git copies are real.

process.env.GIT_AUTHOR_NAME = "t";
process.env.GIT_AUTHOR_EMAIL = "t@t";
process.env.GIT_COMMITTER_NAME = "t";
process.env.GIT_COMMITTER_EMAIL = "t@t";

const kit = defineKit({
  id: "web-kit",
  name: "Web kit",
  about: "A stand-in.",
  kind: "web-app",
  commands: { verify: "npm test" },
});
export const available = { kits: [kit], extensions: [] };

export { project } from "./copied-project.ts";

let clock = 0;
export const now = () =>
  `2026-01-01T00:${String(Math.floor(clock / 60)).padStart(2, "0")}:${String(clock++ % 60).padStart(2, "0")}Z`;

export type Kept = {
  title: string;
  stage: Stage;
  body: string;
  comments: Message[];
  closed?: boolean;
  labels?: string[];
};

export function pretendBoard(kept: Map<number, Kept>) {
  const said: string[] = [];
  const cards: Cards = {
    list: () =>
      Promise.resolve(
        [...kept].map(([number, c]): Card => ({
          number,
          title: c.title,
          stage: c.stage,
          column: c.stage,
          url: `https://github.com/o/r/issues/${String(number)}`,
          labels: c.labels ?? [],
          closed: c.closed ?? false,
          waitsFor: [],
        })),
      ),
    show: async (number) => {
      const [card] = (await cards.list()).filter((c) => c.number === number);
      const c = kept.get(number);
      if (!card || !c) throw new Error("no card");
      return {
        ...card,
        body: c.body,
        agreed: planOf(c.body) !== null,
        comments: c.comments,
        dependsOn: [],
        neededBy: [],
        kept: null,
      };
    },
    move: (number, stage) => {
      const c = kept.get(number);
      if (c) c.stage = stage;
      said.push(`#${String(number)} → ${stage}`);
      return Promise.resolve();
    },
    comment: (number, text) => {
      kept
        .get(number)
        ?.comments.push({ author: "me", body: text, at: now(), where: "card" });
      return Promise.resolve();
    },
    // A comment kept up to date: the last matching one is rewritten.
    keepComment: (number, text, replaces) => {
      const c = kept.get(number);
      const old = c?.comments.findLast((m) => replaces(m.body));
      if (old) old.body = text;
      else
        c?.comments.push({
          author: "me",
          body: text,
          at: now(),
          where: "card",
        });
      said.push(`#${String(number)} kept`);
      return Promise.resolve();
    },
    // A new card, numbered after the last one.
    create: (title, body, stage) => {
      const number = Math.max(0, ...kept.keys()) + 1;
      kept.set(number, {
        title,
        stage: stage ?? "backlog",
        body,
        comments: [],
      });
      said.push(`#${String(number)} made`);
      return cards.show(number);
    },
    bring: () => Promise.reject(new Error("not here")),
    dependOn: () => Promise.reject(new Error("not here")),
    replace: () => Promise.reject(new Error("not here")),
    markStuck: (number, stuck) => {
      const c = kept.get(number);
      if (c)
        c.labels = stuck
          ? [...new Set([...(c.labels ?? []), STUCK_LABEL])]
          : (c.labels ?? []).filter((label) => label !== STUCK_LABEL);
      said.push(`#${String(number)} ${stuck ? "stuck" : "not stuck"}`);
      return Promise.resolve();
    },
    writePlan: (number, plan) => {
      const c = kept.get(number);
      if (c) c.body = withPlan(c.body, plan);
      return Promise.resolve();
    },
    addLabels: (number, labels) => {
      const c = kept.get(number);
      if (c) c.labels = [...new Set([...(c.labels ?? []), ...labels])];
      said.push(`#${String(number)} labelled ${labels.join(", ")}`);
      return Promise.resolve();
    },
    removeLabels: (number, labels) => {
      const c = kept.get(number);
      if (c) c.labels = (c.labels ?? []).filter((one) => !labels.includes(one));
      said.push(`#${String(number)} unlabelled ${labels.join(", ")}`);
      return Promise.resolve();
    },
  };
  return { cards, said };
}

export function pretendPullRequests() {
  const made: (PullRequest & {
    branch: string;
    body: string;
    thread: Message[];
  })[] = [];
  // GitHub's own origin check and links, on the made-up o/r.
  const github = githubCodeHost(realCli(), "o/r");
  const pullRequests: CodeHost = {
    name: "GitHub",
    originProblem: (folder) => github.originProblem(folder),
    fileLink: (commit, path) => github.fileLink(commit, path),
    // The builder makes no release.
    releases: github.releases,
    baseBranch: () => Promise.resolve("main"),
    find: (branch) =>
      Promise.resolve(made.find((p) => p.branch === branch) ?? null),
    open: (o) => {
      const pr = {
        number: 100 + made.length,
        url: `https://github.com/o/r/pull/${String(100 + made.length)}`,
        state: "OPEN" as const,
        draft: o.draft,
        branch: o.branch,
        body: o.body,
        thread: [],
      };
      made.push(pr);
      return Promise.resolve(pr);
    },
    update: (number, body, draft) => {
      const pr = made.find((p) => p.number === number);
      if (pr) Object.assign(pr, { draft, ...(body === null ? {} : { body }) });
      return Promise.resolve();
    },
    comment: (number, text) => {
      made
        .find((p) => p.number === number)
        ?.thread.push({
          author: "me",
          body: text,
          at: now(),
          where: "pull request",
        });
      return Promise.resolve();
    },
    said: (number) =>
      Promise.resolve(made.find((p) => p.number === number)?.thread ?? []),
  };
  return { pullRequests, made };
}

// Each turn: what it writes in its folder, and its answer.
export function pretendClaude(turn: (options: RunOptions) => string | null) {
  const prompts: string[] = [];
  const claude: Claude = {
    run: (options) => {
      // As the real one (warm.ts): every conversation has its id.
      if (!options.session?.id)
        throw new Error("A warm conversation needs a session id.");
      prompts.push(options.prompt);
      options.onActivity("Reading");
      const text = turn(options);
      return Promise.resolve(
        text === null
          ? { ok: false, text: "", error: "spawn claude ENOENT" }
          : { ok: true, text },
      );
    },
  };
  return { claude, prompts };
}

export { settled } from "./builder-waits.ts";

// What a new start of Kobble does with the runs left open, before it takes a
// card again: a test that leaves a run open is not yet a restart.
export function closedByAStart(runs: string): void {
  const at = new Date().toISOString();
  closeCutRuns(runs, {
    running: () => false,
    endOf: () => ({ at, cause: "crashed", why: "it crashed" }),
    now: new Date(at),
  });
}

export function setUp(
  kept: Map<number, Kept>,
  claude: Claude,
  copy: (n: string) => Promise<Workspace>,
  shellOk: boolean[],
  places = 1,
  more: Partial<JobsOptions> = {},
  // What the work tells, besides the board's reading.
  told: Partial<BoardWorkOptions> = {},
) {
  // The agents and the checks are stand-ins, so they leave nothing running.
  nothingIsStarted();
  const board = pretendBoard(kept);
  const prs = pretendPullRequests();
  const checks: string[] = [];
  const runs = join(mkdtempSync(join(tmpdir(), "runs-")), "build-runs.json");
  const jobs = new Jobs({
    cards: board.cards,
    codeHost: prs.pullRequests,
    claude: finishing(claude),
    available,
    runs,
    copies: { build: (number) => copy(cardCopyName(number)) },
    shell: (cwd, command) => {
      checks.push(command);
      if (command === "npm ci")
        return Promise.resolve({ ok: true, output: "" });
      return Promise.resolve({
        ok: shellOk.shift() ?? true,
        output: "1 test failed\nexpected 2",
      });
    },
    ...more,
  });
  const work = new BoardWork({
    cards: board.cards,
    pullRequests: prs.pullRequests,
    jobs,
    onChange: () => undefined,
    now: () => new Date(0),
    places: () => places,
    ...told,
  });
  return { work, board, prs, checks, runs, jobs };
}

// The commit a link to `path` names in a text: a full commit id, never a
// branch; null when no link names one.
export function linkedCommit(text: string, path: string): string | null {
  const escaped = path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`/blob/([0-9a-f]{40})/${escaped}`).exec(text)?.[1] ?? null;
}

// The project's origin (the board's repository): a file as a commit has it,
// which must be one the branch holds; and the branch deleted, as when its
// pull request is merged.
export function origin(folder: string) {
  const git = (...args: string[]) =>
    run("git", ["-C", join(folder, "origin.git"), ...args]);
  return {
    show: async (branch: string, commit: string, path: string) => {
      await git("merge-base", "--is-ancestor", commit, branch);
      return await git("show", `${commit}:${path}`);
    },
    deleteBranch: async (branch: string) =>
      await git("branch", "--delete", "--force", branch),
    showNow: async (commit: string, path: string) =>
      await git("show", `${commit}:${path}`),
  };
}

// What a round says that built and checked nothing: its words alone.
export function onlySaid(text: string): { page: string; built: boolean } {
  return { page: text, built: true };
}

// Jobs whose clock is behind the board's: the waits before trying again
// (retries.ts) are over at the next reading.
export const TRIED_AT_ONCE = { now: () => new Date(-3_600_000) };
