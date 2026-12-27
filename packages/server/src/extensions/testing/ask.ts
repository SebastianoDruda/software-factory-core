import { randomUUID } from "node:crypto";

import type { Claude } from "@software-factory/core";

import { inLanguage } from "../../language.ts";
import { browserMcp, TestProblem } from "../../kobble/browser.ts";
import { personaTestSkill } from "./prompts.ts";

export type TestPromptOptions = {
  mcp?: ReturnType<typeof browserMcp>;
  onText?: (text: string) => void;
  timeLimitMs?: number;
  Problem?: new (message: string) => Error;
  // What it reads, when not the persona-test skill.
  guide?: string;
};

export async function askForTest(
  claude: Claude,
  cwd: string,
  prompt: string,
  more: TestPromptOptions = {},
): Promise<string> {
  const { timeLimitMs, Problem = TestProblem, guide, ...rest } = more;
  const result = await claude.run({
    agent: "tester",
    cwd,
    prompt,
    readOnly: true,
    tools: [],
    ...rest,
    instructions: inLanguage(guide ?? personaTestSkill()),
    session: { id: randomUUID(), resume: false },
    once: true,
    timeLimitMs: timeLimitMs ?? 20 * 60_000,
    onActivity: () => {},
  });
  if (!result.ok)
    throw new Problem(
      `Claude Code could not run the test: ${result.error ?? "no reason given"}.`,
    );
  return result.text;
}
