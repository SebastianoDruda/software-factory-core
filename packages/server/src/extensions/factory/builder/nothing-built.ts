// "Ready" is believed only with something built (issue #1570): a builder that
// says it on a branch with no work is told once, in the same conversation, and
// when it says it again the card waits for the owner. The card's own page and
// pictures are no work; what the git hooks refused to commit is.

import { run } from "@software-factory/core";

import type { Answer } from "./line-tools.ts";
import { changedFiles } from "./checks.ts";
import { pageText } from "./page-file.ts";
import { forGitHub } from "./page.ts";
import { type Ask, askMark } from "./protocol.ts";
import { builtFiles } from "./run-folder.ts";

type Looked = {
  card: { number: number };
  at: { build: () => Promise<{ path: string }> };
  codeHost: { baseBranch: () => Promise<string> };
  onActivity: (line: string) => void;
};

async function uncommitted(copy: string): Promise<string[]> {
  const out = await run("git", [
    "-C",
    copy,
    "status",
    "--porcelain",
    "--no-renames",
    "--untracked-files=all",
  ]);
  // Two letters of state and a space before each path.
  return out.split("\n").flatMap((line) => (line ? [line.slice(3)] : []));
}

async function holdsWork(tools: Looked, base: string): Promise<boolean> {
  const copy = (await tools.at.build()).path;
  const files = [
    ...(await changedFiles(copy, base)),
    ...(await uncommitted(copy)),
  ];
  return builtFiles(files, tools.card.number).length > 0;
}

const reminder = (card: number) =>
  [
    `## Nothing is built yet: card #${String(card)}`,
    "",
    "You said `ready`, but the card's branch holds no change (the card's own page and pictures don't count).",
    "If nothing needs building, call `done` with `nothing to do`.",
    "If you need a person (a permission, a decision, a key), call `ask`.",
    "If something is still missing, build it, then call `done` with `ready`.",
  ].join("\n");

// The question the card waits with, with what the builder wrote behind it.
async function stillNothing(tools: Looked): Promise<Answer> {
  const copy = (await tools.at.build()).path;
  const page = forGitHub(pageText(copy, tools.card.number));
  const ask: Ask = {
    about: "",
    question:
      "Nothing was built for this card. What should the builder do about it?",
    where:
      "The builder said it was ready, was told that the card's branch holds no change, and said it again. Your answer starts the build again.",
    answers: [],
    suggested: null,
    kind: "decide",
    ...(page ? { more: `**What the builder wrote:**\n\n${page}` } : {}),
  };
  return {
    status: "blocked",
    text: [ask.question, ask.where, ask.more, askMark(ask)]
      .filter(Boolean)
      .join("\n\n"),
  };
}

// A job's turns, each `ready` looked at; the builder is told once in the job.
export function onlyReadyWithWork<N>(
  tools: Looked,
  turn: (prompt: string, needs: N) => Promise<Answer>,
): (prompt: string, needs: N) => Promise<Answer> {
  let told = false;
  // Asked before the builder's first turn: GitHub's limit running out while
  // it builds must not lose the finished build.
  let base: string | undefined;
  const empty = async (answer: Answer) =>
    answer.status === "done" && !(await holdsWork(tools, base ?? ""));
  return async (prompt, needs) => {
    base ??= await tools.codeHost.baseBranch();
    let answer = await turn(prompt, needs);
    if (!(await empty(answer))) return answer;
    if (!told) {
      told = true;
      tools.onActivity(
        "The builder said ready, but the branch holds no change: told once",
      );
      answer = await turn(reminder(tools.card.number), needs);
      if (!(await empty(answer))) return answer;
    }
    tools.onActivity(
      "The card waits for the owner: ready twice, and the branch holds no change",
    );
    return await stillNothing(tools);
  };
}
