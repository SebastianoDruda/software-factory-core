// git or the agent's command (Claude Code, or Codex) cannot be run: Apple's
// licence not accepted after an update, a program gone from the PATH. It is
// looked at before a card is taken and before each step, and again when a
// step fails, since the program may have stopped working while it ran. Every
// card waits, with its work kept, and carries on by itself once both run.
// The same places make every card wait while the project is on a newer
// Kobble than the one running (older-kobble.ts).

import { homedir } from "node:os";

import {
  type Claude,
  commandNotFound,
  commandProblem,
} from "@software-factory/core";

import { baseBranchFor } from "../../../base-branch.ts";
import { errorLineIn } from "../../../prototypes/start-errors.ts";
import { saidAlready } from "./disk-pause.ts";
import { waitForNewerKobble } from "./older-kobble.ts";
import { readNote } from "./protocol.ts";
import { clockOf, Paused } from "./usage-limit.ts";
import type { RunStep, Outcome } from "./walk.ts";

export const TOOLS_WAIT_MS = 5 * 60_000;

type Missing = { program: string; said: string; fix: string };

export async function toolsMissing(claude: Claude): Promise<Missing | null> {
  const git = await commandProblem("git");
  if (git !== null) return { program: "git", said: git, fix: gitFix(git) };
  const agent = (await claude.problem?.("builder")) ?? null;
  if (agent === null) return null;
  return {
    program: "the agent's command",
    said: agent,
    fix: agentFix(agent),
  };
}

function agentFix(said: string): string {
  return commandNotFound(said)
    ? "Install Claude Code (https://claude.com/claude-code; with Codex chosen, install Codex), or set CLAUDE_PATH (CODEX_PATH) to where it is and restart the factory."
    : "The program is there but does not start: run `claude --version` (`codex --version` with Codex) in a terminal to see why.";
}

function gitFix(said: string): string {
  if (/xcode(build)? (license|-license)|xcodebuild/i.test(said))
    return "Accept Apple's licence: open Terminal and run `sudo xcodebuild -license accept`.";
  if (/xcode-select|active developer path/i.test(said))
    return "Install Apple's command line tools: open Terminal and run `xcode-select --install`.";
  return commandNotFound(said)
    ? "Install git (https://git-scm.com/downloads), or add it to the PATH and restart the factory."
    : "git is there but does not start: run `git --version` in a terminal to see why.";
}

// The one line of what the program printed that says what went wrong, fit
// for a note that may be public: the home folder, which often holds the
// person's account name, is written as `~`.
export function saidLine(said: string, home: string = homedir()): string {
  let shown = said;
  if (home.length > 1)
    for (const folder of new Set([home, home.replaceAll("\\", "/")])) {
      const literal = folder.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      shown = shown.replace(
        new RegExp(`${literal}(?![\\w-]|\\.\\w)`, "g"),
        "~",
      );
    }
  // A backtick would end the code span the line is shown in.
  return (errorLineIn(shown.split("\n")) ?? "").replaceAll("`", "'");
}

export function toolsPause(
  missing: Missing,
  now: Date,
  thread: readonly { body: string }[],
): Paused {
  const until = new Date(now.getTime() + TOOLS_WAIT_MS);
  const what = `Waiting: ${missing.program} cannot be run on this computer (\`${saidLine(missing.said)}\`).`;
  const pause = new Paused(
    until,
    [
      what,
      missing.fix,
      `The factory carries on with this card by itself once it works, looking again at about ${clockOf(until)}; what is done so far is kept.`,
    ].join(" "),
    false,
    `${missing.program} cannot be run`,
    "tool-missing",
  );
  // Said once, and again when what is missing changes.
  const last = thread.findLast((m) => readNote(m.body) === "paused");
  pause.quiet =
    saidAlready(thread, "tool-missing") && (last?.body.includes(what) ?? false);
  return pause;
}

type Looking = {
  claude: Claude;
  // The project's folder and its base branch, where its version is read;
  // none: it is not.
  project?: string;
  codeHost: { baseBranch: () => Promise<string> };
  now: () => Date;
  thread: readonly { body: string }[];
};

export function lookingAt(
  { claude, project, codeHost }: Omit<Looking, "now" | "thread">,
  { thread }: { thread: Looking["thread"] },
  now: () => Date,
): Looking {
  return {
    claude,
    ...(project ? { project } : {}),
    codeHost,
    now,
    thread,
  };
}

export async function waitForTools(looking: Looking): Promise<void> {
  const missing = await toolsMissing(looking.claude);
  if (missing) throw toolsPause(missing, looking.now(), looking.thread);
  await waitForKobble(looking);
}

export async function waitForKobble({
  project,
  codeHost,
  now,
  thread,
}: Looking): Promise<void> {
  if (!project) return;
  const base = await baseBranchFor(project, codeHost);
  await waitForNewerKobble(project, base, now(), thread);
}

// A step run only while the programs run; a step that failed because one
// stopped working is a wait, never a stuck card.
export function withTools(looking: Looking, run: RunStep): RunStep {
  const failed = (outcome: Outcome) =>
    outcome.kind === "stop" &&
    outcome.note !== "blocked" &&
    outcome.note !== "question";
  return async (step, input) => {
    await waitForTools(looking);
    let outcome: Outcome;
    try {
      outcome = await run(step, input);
    } catch (error) {
      await waitForTools(looking);
      throw error;
    }
    if (failed(outcome)) await waitForTools(looking);
    return outcome;
  };
}
