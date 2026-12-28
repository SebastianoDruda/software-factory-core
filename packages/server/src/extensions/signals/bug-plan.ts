// A clear bug that goes to Bolt by itself is planned first (by-itself.ts):
// one read-only run with Doodle's model, the team's memory and the team's own
// pages for Doodle (guide bug-plan.md). It gets the ticket and what the
// try-out saw, never what people said: the plan goes on the team's board. It
// answers with a plan, or with the one question only the team can decide.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { Claude } from "@software-factory/core";
import { guidesFolder } from "@software-factory/skills";
import { z } from "zod";

import { Refused } from "../../refused.ts";
import { instructionsOf, ownGuideFiles } from "../../skill-folder.ts";
import type { SortGroup } from "./sorter-helpers.ts";
import { saw, numbered } from "./try-out-card.ts";
import { jsonIn } from "./try-out-read.ts";

const TIME_LIMIT_MS = 20 * 60_000;

export type BugPlan = { plan: string } | { ask: string };

const text = z.string().trim().min(1);
const saidSchema = z.union([
  z.strictObject({ plan: text }),
  z.strictObject({ ask: text.max(600) }),
]);

function promptOf(group: SortGroup): string {
  const { tryOut } = group;
  return [
    `Plan the fix of this bug: ${group.title}`,
    group.detail || group.about || group.why,
    group.agreed ? `What it breaks was agreed in: ${group.agreed}` : "",
    group.would
      ? `What Sieve would do (one way, not agreed): ${group.would}`
      : "",
    group.recurs?.length
      ? `It was fixed before and came back. The earlier cards: ${group.recurs.map((one) => `#${String(one)}`).join(", ")}. Say why that did not hold.`
      : "",
    tryOut
      ? [
          "## What was seen",
          "",
          ...numbered(tryOut.steps),
          "",
          ...saw(tryOut),
        ].join("\n")
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

function instructions(factory: string): string {
  const guide = readFileSync(join(guidesFolder, "bug-plan.md"), "utf8").trim();
  const theirs = ownGuideFiles(factory, "doodle");
  return theirs.length === 0
    ? guide
    : `${guide}\n\n## The team's own pages for Doodle\n\n${instructionsOf(theirs)}`;
}

export async function planBug(
  claude: Claude,
  on: { group: SortGroup; project: string; factory: string; session: string },
): Promise<BugPlan> {
  const result = await claude.run({
    agent: "explorer",
    cwd: on.project,
    prompt: promptOf(on.group),
    readOnly: true,
    tools: ["Read", "Grep", "Glob"],
    deny: ["Read(**/.env*)"],
    instructions: instructions(on.factory),
    session: { id: on.session, resume: false },
    once: true,
    timeLimitMs: TIME_LIMIT_MS,
    onActivity: () => undefined,
  });
  if (!result.ok)
    throw new Refused(
      `The fix could not be planned: ${result.error ?? "no reason given"}.`,
    );
  const said = saidSchema.safeParse(jsonIn(result.text));
  if (!said.success)
    throw new Refused(
      "The fix could not be planned: the plan was not readable.",
    );
  return said.data;
}
