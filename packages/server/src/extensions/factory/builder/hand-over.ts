// The build line's "Open the pull request" step: opens the card's pull
// request (or updates the one there is) with the card's page. A branch with
// no change from main has nothing to open: the card goes to Done (a pull
// request with no commits is refused by the code host, and the card would be
// taken again and again). Each call to GitHub is tried again when it fails
// for a moment (code-host-calls.ts).

import { existsSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

import type { Available } from "@software-factory/core";

import type { Cards } from "../../../cards/cards.ts";
import { afterMerge, leftMark, leftOf } from "../../../cards/part-left.ts";
import type { CodeHost } from "../../../code-host.ts";
import type { CodeHostCall } from "../../../code-host-calls.ts";
import { headOf } from "../../../push.ts";
import { commitTurn, publishBranch } from "./branches.ts";
import { changedFiles } from "./checks.ts";
import type { BoardCard } from "./decide.ts";
import { codeOf } from "./kept.ts";
import { uncheckedReason } from "./no-checks.ts";
import { pageText } from "./page-file.ts";
import { forGitHub } from "./page.ts";
import { linkRepositoryFiles, type Note } from "./protocol.ts";
import { type During, notKept } from "./step-parts.ts";
import { openOrUpdate } from "./pull-requests.ts";
import { builtFiles, runsFolderOf } from "./run-folder.ts";
import type { Outcome } from "./walk.ts";

export type HandOverTools = {
  card: BoardCard;
  cards: Cards;
  codeHost: CodeHost;
  // The kits and extensions, to say when no check ran (no-checks.ts).
  available: Available;
  at: { build: () => Promise<{ path: string }> };
  say: (text: string, note: Note) => Promise<void>;
  onActivity: (line: string) => void;
  during?: During;
  // The code all tests passed on (kept.ts).
  tested: () => string | undefined;
  // The code the quick check passed on.
  quick?: () => string | undefined;
  // What of the card is still to do; "" when nothing is.
  left: () => string;
  // Whether the card goes on to be merged by itself, in the merge line,
  // which tests it there (none: it is checked before it is handed over).
  testedInLine?: () => Promise<boolean>;
  stillOurs?: () => Promise<void>;
};

export const CHANGED_SINCE_TESTS =
  "The code changed since all tests passed on it.";
export const BACK_TO_CHECK =
  "The code changed since its quick check: back to it.";
export const TESTED_IN_LINE =
  "The code changed since its quick check: the merge line runs all tests, then merges.";

// The calls: one for each ask of GitHub, and one for opening the pull
// request as a whole (it asks a few times).
export type HandOverCalls = { call: CodeHostCall; open: CodeHostCall };

// Whether this round built something (else only main was brought in, or the
// card is handed over a second time).
export type Said = { built: boolean };

// The card's page with its pictures linked in the pushed commit, so they
// open where the code lives and after the branch is deleted.
export async function linkedPage(
  copy: string,
  card: number,
  codeHost: Pick<CodeHost, "fileLink">,
): Promise<string> {
  const text = pageText(copy, card);
  if (!text) return "";
  const folder = runsFolderOf(copy);
  const commit = await headOf(copy);
  return linkRepositoryFiles(text, (path) => {
    const file = [resolve(folder, path), join(copy, path)].find((one) =>
      existsSync(one),
    );
    return file
      ? codeHost.fileLink(commit, relative(copy, file).split(sep).join("/"))
      : path;
  });
}

// Writes on the card what is still to do, or that nothing is any more.
async function sayLeft(
  { card, say, left }: HandOverTools,
  call: CodeHostCall,
): Promise<void> {
  const now = left();
  if (now === leftOf(card.thread)) return;
  const words = now
    ? `Only part of this card is built, so it stays open. Still to do: ${now}`
    : "The rest of this card is built.";
  await call(() => say(`${words}\n\n${leftMark(now)}`, "part"));
}

export async function openPullRequest(
  tools: HandOverTools,
  { built }: Said,
  { call, open }: HandOverCalls,
): Promise<Outcome> {
  const { card, cards, codeHost, at } = tools;
  const copy = (await at.build()).path;
  const base = await call(() => codeHost.baseBranch());
  const changed = builtFiles(await changedFiles(copy, base), card.number);
  if (changed.length === 0) {
    await call(() =>
      tools.say(
        [
          "Nothing to change: the builder made no change for this card, so there is no pull request.",
          forGitHub(pageText(copy, card.number)),
        ]
          .filter(Boolean)
          .join("\n\n"),
        "nothing-to-change",
      ),
    );
    await sayLeft(tools, call);
    await call(() => cards.move(card.number, afterMerge(tools.left())));
    return { kind: "end", to: "done" };
  }
  // What was changed since the quick check (a word Mimic fixed) is checked
  // before it is pushed, unless the card goes straight to the merge line,
  // which runs all tests. The page and pictures are pushed as they are.
  const during = tools.during ?? notKept;
  await during("push", undefined, () =>
    commitTurn(copy, card, tools.onActivity),
  );
  const code = await codeOf(copy);
  const tested = code === tools.tested();
  if (!tested && code !== tools.quick?.()) {
    if (!(await tools.testedInLine?.()))
      return { kind: "fail", report: BACK_TO_CHECK, expected: true };
    tools.onActivity(TESTED_IN_LINE);
  }
  await tools.stillOurs?.();
  const refused = await during("push", undefined, () =>
    publishBranch(copy, card, call),
  );
  if (refused !== null) return { kind: "fail", report: refused };
  const page = forGitHub(await linkedPage(copy, card.number, codeHost));
  // A card says "every check passes" only when checks ran.
  const none = uncheckedReason(copy, tools.available, changed);
  const closing = { left: tools.left(), was: leftOf(card.thread) };
  await open(() =>
    openOrUpdate(codeHost, card, { page, built, ...closing }, none, tested),
  );
  // Said once the request is open: a card must not count as finished by an
  // earlier one that is merged.
  await sayLeft(tools, call);
  return { kind: "pass" };
}
