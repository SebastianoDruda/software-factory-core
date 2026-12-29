// Doodle plans one ticket, with nobody in the talk: one read-only run with
// Doodle's model, the shared memory, its own guide (plan-ahead.md) and pages,
// and the team's own pages for Doodle, which win. It gets the ticket and what
// the try-out saw, never what people said: the plan goes on the team's board.
// It answers with the plan, with a question only the team can decide, or that
// the ticket is better explored.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  BUG_PARTS,
  type Claude,
  type KobbleSignal,
  planQuestionSchema,
  type PlanQuestion,
  type TicketPlan,
  WISH_PARTS,
} from "@software-factory/core";
import { guidesFolder } from "@software-factory/skills";
import { z } from "zod";

import { checkHtml, labelsOf } from "../../drawing-html.ts";
import { Refused } from "../../refused.ts";
import { guideFiles, instructionsOf } from "../../skill-folder.ts";
import { planKind } from "./rules.ts";
import type { SortGroup } from "./sorter-helpers.ts";
import { repeats } from "./ticket-text.ts";
import { numbered, saw } from "./try-out-card.ts";
import { jsonIn } from "./try-out-read.ts";

const TIME_LIMIT_MS = 20 * 60_000;
// More questions than this, and the ticket is better explored.
export const MOST_QUESTIONS = 4;

const text = z.string().trim().min(1);

const planSchema = z.strictObject({
  lines: z.array(text).min(1).max(4),
  picture: z.string().nullish(),
  parts: z.record(z.string(), text),
  // A bug's: how sure the cause is, and whether the fix is this project's.
  // Not said, or said otherwise: it waits for a person.
  cause: z.enum(["known", "guess", "unknown"]).optional().catch(undefined),
  here: z.boolean().optional().catch(undefined),
});

const saidSchema = z.union([
  z.strictObject({ plan: planSchema }),
  z.strictObject({ question: planQuestionSchema }),
  z.strictObject({ explore: text.max(300) }),
]);

export type Planned =
  | { plan: Pick<TicketPlan, "lines" | "picture" | "parts" | "cause" | "here"> }
  | { question: PlanQuestion }
  | { explore: string };

export type PlanOn = {
  group: SortGroup;
  // What people said, only to check the plan repeats none of it.
  signals: KobbleSignal[];
  // The other tickets' titles.
  others: string[];
  project: string;
  factory: string;
  session: () => string;
};

const recurred = ({ recurs }: SortGroup): string => {
  if (!recurs?.length) return "";
  const cards = recurs.map((one) => `#${String(one)}`).join(", ");
  return `It was fixed before and came back. The earlier cards: ${cards}. Say why that did not hold.`;
};

const seen = ({ tryOut }: SortGroup): string =>
  tryOut?.state === "seen"
    ? [
        "## What was seen",
        "",
        ...numbered(tryOut.steps),
        "",
        ...saw(tryOut),
      ].join("\n")
    : "";

function answeredSoFar({ plan }: SortGroup): string {
  const answers = plan?.answers ?? [];
  if (answers.length === 0) return "";
  const last =
    answers.length >= MOST_QUESTIONS
      ? "That is all the questions there are: plan now, or say it is better explored."
      : "Ask only if one of these answers opens something only they can decide.";
  const lines = answers.map((one) => `- ${one.question.ask} → ${one.answer}`);
  return ["## The team answered", "", ...lines, "", last].join("\n");
}

function othersOf(others: string[]): string {
  if (others.length === 0) return "";
  const lines = others.map((one) => `- ${one}`).join("\n");
  return `## The other tickets\n\n${lines}`;
}

function promptOf({ group, others }: PlanOn): string {
  return [
    `Plan this ${planKind(group) === "bug" ? "bug's fix" : "wish"}: ${group.title}`,
    group.detail || group.about || group.why,
    group.agreed ? `What it breaks was agreed in: ${group.agreed}` : "",
    group.would
      ? `What Sieve would do (one way, not agreed): ${group.would}`
      : "",
    recurred(group),
    seen(group),
    answeredSoFar(group),
    othersOf(others),
  ]
    .filter(Boolean)
    .join("\n\n");
}

// Plan-ahead first, then the pages of Doodle's that hold without a talk, and
// the team's own.
function instructions(factory: string): string {
  const guide = readFileSync(join(guidesFolder, "plan-ahead.md"), "utf8");
  const pages = guideFiles(factory, "doodle").filter(
    (one) =>
      one.own ||
      one.name === "docs/think-further.md" ||
      one.name === "docs/our-way.md",
  );
  return `${guide.trim()}\n\n${instructionsOf(pages)}`;
}

// Every word of a question and those after it.
const wordsIn = (question: PlanQuestion): string[] => [
  question.ask,
  ...question.answers.flatMap((one) => [
    one.label,
    one.hint ?? "",
    ...(one.next ? wordsIn(one.next) : []),
  ]),
];

const depthOf = (question: PlanQuestion): number =>
  1 +
  Math.max(
    0,
    ...question.answers.map((one) => (one.next ? depthOf(one.next) : 0)),
  );

function noOnesWords(words: string[], signals: KobbleSignal[]): void {
  if (words.some((one) => repeats(one, signals)))
    throw new Refused(
      "It repeats what somebody said, or names a customer. The plan may be public: say it in your own words.",
    );
}

// What was said, checked: every part of the template there, nobody's words,
// and a sketch that is safe to show. `lax`: a sketch that is not is left out.
function read(said: string, on: PlanOn, lax: boolean): Planned {
  const found = saidSchema.safeParse(jsonIn(said));
  if (!found.success)
    throw new Refused("The answer was not the JSON asked for.");
  const answer = found.data;
  const answered = on.group.plan?.answers.length ?? 0;
  if ("explore" in answer) {
    noOnesWords([answer.explore], on.signals);
    return answer;
  }
  if ("question" in answer) {
    noOnesWords(wordsIn(answer.question), on.signals);
    if (answered + depthOf(answer.question) > MOST_QUESTIONS)
      return {
        explore: answer.question.ask,
      };
    return answer;
  }
  const { lines, parts } = answer.plan;
  const wanted = planKind(on.group) === "bug" ? BUG_PARTS : WISH_PARTS;
  const missing = wanted.filter((part) => !parts[part]);
  if (missing.length > 0)
    throw new Refused(`The plan lacks these parts: ${missing.join(", ")}.`);
  const drawn = sketch(answer.plan.picture, lax);
  noOnesWords(
    [...lines, ...Object.values(parts), ...labelsOf(drawn ?? "")],
    on.signals,
  );
  return {
    plan: {
      lines,
      ...(drawn ? { picture: drawn } : {}),
      parts: wanted.map((part) => ({ part, text: parts[part] ?? "" })),
      ...(planKind(on.group) === "bug" ? sureness(answer.plan) : {}),
    },
  };
}

const sureness = ({
  cause,
  here,
}: z.infer<typeof planSchema>): Pick<TicketPlan, "cause" | "here"> =>
  here === undefined
    ? { cause: "unknown" }
    : { cause: cause ?? "unknown", here };

function sketch(
  picture: string | null | undefined,
  lax: boolean,
): string | null {
  if (!picture?.trim()) return null;
  try {
    return checkHtml(picture);
  } catch (error) {
    if (lax) return null;
    throw error;
  }
}

async function ask(claude: Claude, on: PlanOn, more: string): Promise<string> {
  const result = await claude.run({
    agent: "explorer",
    cwd: on.project,
    prompt: [promptOf(on), more].filter(Boolean).join("\n\n"),
    readOnly: true,
    tools: ["Read", "Grep", "Glob"],
    deny: ["Read(**/.env*)"],
    instructions: instructions(on.factory),
    session: { id: on.session(), resume: false },
    once: true,
    timeLimitMs: TIME_LIMIT_MS,
    onActivity: () => undefined,
  });
  if (!result.ok)
    throw new Refused(
      `Doodle could not plan it: ${result.error ?? "no reason given"}.`,
    );
  return result.text;
}

// One more try when the answer is refused, told why.
export async function planTicket(claude: Claude, on: PlanOn): Promise<Planned> {
  const first = await ask(claude, on, "");
  try {
    return read(first, on, false);
  } catch (error) {
    if (!(error instanceof Refused)) throw error;
    const again = await ask(
      claude,
      on,
      `Your last answer was refused: ${error.message} Answer again, whole.`,
    );
    try {
      return read(again, on, true);
    } catch (second) {
      if (!(second instanceof Refused)) throw second;
      throw new Refused(`Doodle could not plan it: ${second.message}`);
    }
  }
}
