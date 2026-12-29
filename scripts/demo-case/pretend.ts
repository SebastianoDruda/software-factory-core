// Failures on command in a demo (`npm run demo:case -- <name>`): no internet,
// a full disk, a step that fails three times, GitHub's hourly limit used up.
// Each is a file in the demo's `.git` that only the demo's own Kobble reads
// (pretendEnv, set by the demo's start commands), and `demo:case -- end`
// takes every one away.

import { existsSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { modelSettings, providerOf, readGroup } from "@software-factory/core";

const claude = fileURLToPath(new URL("claude.mjs", import.meta.url));

const runFile = (project: string) => join(project, ".git", "kobble-pretend");
const diskFile = (project: string) =>
  join(project, ".git", "kobble-free-bytes");
// When a pretended GitHub limit opens again (pretended-limit.ts), and for the
// "after" cases the step it runs out after (claude.mjs).
const limitFile = (project: string) =>
  join(project, ".git", "kobble-github-limit");

// How long a pretended GitHub limit stays used up: long enough to see the
// wait, short enough to see the card carry on.
export const LIMIT_MS = 2 * 60_000;

// What the demo's Kobble is started with, so the cases can reach it. Windows
// cannot start a script as `claude`, so only the full disk and the limit at
// once work there.
export function pretendEnv(project: string): Record<string, string> {
  const env: Record<string, string> = {
    KOBBLE_FREE_BYTES_FILE: diskFile(project),
    KOBBLE_GITHUB_LIMIT_FILE: limitFile(project),
  };
  if (process.platform === "win32") return env;
  return {
    ...env,
    KOBBLE_PRETEND: runFile(project),
    KOBBLE_REAL_CLAUDE: process.env.CLAUDE_PATH ?? "claude",
    CLAUDE_PATH: claude,
  };
}

export type Failure = {
  name: string;
  // Its line in the list.
  about: string;
  // The file it writes, and what the file holds.
  file: (project: string) => string;
  holds: () => string;
  // What to do to see it.
  then: string;
  // The step it happens at the end of: the agent is then a stand-in.
  after?: "build" | "try";
};

const BUILD =
  "Switch the builder on and give it a card (the `interrupted` case makes one).";
const WAITS =
  "Kobble says GitHub's hourly limit is used up and until when, then carries on by itself.";

export const FAILURES: Failure[] = [
  {
    name: "no-internet",
    about: "Claude cannot be reached, as with no internet",
    file: runFile,
    holds: () => "getaddrinfo ENOTFOUND api.anthropic.com",
    then: `${BUILD} Kobble tries again for a few minutes, then the card waits.`,
  },
  {
    name: "full-disk",
    about: "the disk has too little room for a card",
    file: diskFile,
    holds: () => String(1024 ** 3),
    then: `${BUILD} The card waits for room.`,
  },
  {
    name: "failing-step",
    about: "a step fails every time, so the third time asks a person",
    file: runFile,
    holds: () => "The demo made this step fail",
    then: `${BUILD} It is tried again after one and after five minutes, then asks.`,
  },
  {
    name: "github-limit",
    about: "GitHub's hourly limit is used up at once",
    file: limitFile,
    holds: () =>
      JSON.stringify({ until: new Date(Date.now() + LIMIT_MS).toISOString() }),
    then: `${BUILD} ${WAITS} It opens again in two minutes; a card Bolt has not taken yet is taken at the next reading of the board after that, within five minutes.`,
  },
  afterStep("build", "Build"),
  afterStep("try", "Try it"),
];

function afterStep(after: "build" | "try", step: string): Failure {
  return {
    name: `github-limit-after-${after}`,
    about: `GitHub's hourly limit runs out just as ${step} ends`,
    file: limitFile,
    holds: () => JSON.stringify({ after, forMs: LIMIT_MS }),
    then: `${BUILD} ${WAITS} It opens again two minutes after it runs out. Until you end it, a stand-in answers the agent's steps at once: its answers are made up and use no AI.`,
    after,
  };
}

// Why the stand-in for the agent cannot work in this demo; null when it can.
// Reads the general settings of the Kobble this process is pointed at
// (SOFTWARE_FACTORY_HOME).
export function cannotStandIn(
  project: string,
  platform: NodeJS.Platform = process.platform,
): string | null {
  if (platform === "win32")
    return "Windows cannot start the demo's stand-in for Claude";
  const settings = readGroup(modelSettings, join(project, "factory"));
  if (providerOf("builder", settings) === "codex")
    return "the demo's builder runs on Codex, and the stand-in answers only for Claude";
  return null;
}

export function pretend(project: string, failure: Failure): void {
  writeFileSync(failure.file(project), `${failure.holds()}\n`);
}

// Ends every pretended failure; true when one was on.
export function endPretending(project: string): boolean {
  const files = [runFile(project), diskFile(project), limitFile(project)];
  const on = files.some((file) => existsSync(file));
  for (const file of files) rmSync(file, { force: true });
  return on;
}
