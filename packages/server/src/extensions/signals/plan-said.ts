// What Doodle answers when it plans a ticket, and whether it can be kept:
// every part of the template there, nobody's words, and sketches that are safe
// to show.

import {
  BUG_PARTS,
  type KobbleSignal,
  openingSchema,
  type PlanOpening,
  planQuestionSchema,
  type PlanQuestion,
  type PlanWay,
  planWaySchema,
  type TicketPlan,
  WISH_PARTS,
} from "@software-factory/core";
import { z } from "zod";

import { checkHtml, labelsOf } from "../../drawing-html.ts";
import { Refused } from "../../refused.ts";
import { planKind } from "./rules.ts";
import type { SortGroup } from "./sorter-helpers.ts";
import { repeats } from "./ticket-text.ts";
import { jsonIn } from "./try-out-read.ts";

// More questions than this, and the ticket is better explored.
export const MOST_QUESTIONS = 4;

const text = z.string().trim().min(1);

const partsSchema = z.record(z.string(), text);

const planSchema = z.strictObject({
  lines: z.array(text).min(1).max(4),
  picture: z.string().nullish(),
  parts: partsSchema,
  // A bug's: how sure the cause is, and whether the fix is this project's.
  // Not said, or said otherwise: it waits for a person.
  cause: z.enum(["known", "guess", "unknown"]).optional().catch(undefined),
  here: z.boolean().optional().catch(undefined),
});

const waysSchema = z.strictObject({
  ask: text,
  parts: partsSchema,
  ways: z.array(planWaySchema).min(2).max(3),
});

const saidSchema = z.union([
  z.strictObject({ plan: planSchema }),
  z.strictObject({ ways: waysSchema }),
  z.strictObject({ question: planQuestionSchema }),
  // Only what is open, or also answers to tap.
  z.strictObject({ explore: z.union([text.max(300), openingSchema]) }),
]);

export type Planned =
  | { plan: Pick<TicketPlan, "lines" | "picture" | "parts" | "cause" | "here"> }
  | { ways: Pick<TicketPlan, "ask" | "parts"> & { ways: PlanWay[] } }
  | { question: PlanQuestion }
  | { explore: PlanOpening };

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

type On = { group: SortGroup; signals: KobbleSignal[] };

// What was said, checked. `lax`: a sketch that is not safe is left out.
export function readPlanned(said: string, on: On, lax: boolean): Planned {
  const found = saidSchema.safeParse(jsonIn(said));
  if (!found.success)
    throw new Refused("The answer was not the JSON asked for.");
  const answer = found.data;
  if ("explore" in answer) return { explore: opening(answer.explore, on, lax) };
  if ("question" in answer) return asked(answer.question, on);
  if ("ways" in answer) return { ways: waysOf(answer.ways, on, lax) };
  const { lines, parts } = answer.plan;
  const kept = partsOf(parts, on);
  const drawn = sketch(answer.plan.picture, lax);
  noOnesWords(
    [...lines, ...Object.values(parts), ...labelsOf(drawn ?? "")],
    on.signals,
  );
  return {
    plan: {
      lines,
      ...(drawn ? { picture: drawn } : {}),
      parts: kept,
      ...(planKind(on.group) === "bug" ? sureness(answer.plan) : {}),
    },
  };
}

function asked(question: PlanQuestion, on: On): Planned {
  noOnesWords(wordsIn(question), on.signals);
  const answered = on.group.plan?.answers.length ?? 0;
  if (answered + depthOf(question) <= MOST_QUESTIONS) return { question };
  return {
    explore: {
      ask: question.ask,
      answers: question.answers.map(({ label, hint }) => ({
        label,
        ...(hint ? { hint } : {}),
      })),
    },
  };
}

// Every part of the template, in its order.
function partsOf(parts: Record<string, string>, on: On): TicketPlan["parts"] {
  const wanted = planKind(on.group) === "bug" ? BUG_PARTS : WISH_PARTS;
  const missing = wanted.filter((part) => !parts[part]);
  if (missing.length > 0)
    throw new Refused(`The plan lacks these parts: ${missing.join(", ")}.`);
  return wanted.map((part) => ({ part, text: parts[part] ?? "" }));
}

type Answer = PlanOpening["answers"][number];

// The same, its sketch checked, or left out where it may be.
function withSketch<T extends Answer | PlanWay>(one: T, lax: boolean): T {
  const { picture, ...rest } = one;
  const drawn = sketch(picture, lax);
  return { ...rest, ...(drawn ? { picture: drawn } : {}) } as T;
}

const wordsOf = ({ label, hint, picture }: Answer): string[] => [
  label,
  hint ?? "",
  ...labelsOf(picture ?? ""),
];

// Names are how a tap says which one: each only once.
function eachOnce(names: string[]): void {
  if (new Set(names.map((one) => one.toLowerCase())).size < names.length)
    throw new Refused("Two of them have the same name.");
}

function opening(
  said: string | PlanOpening,
  on: On,
  lax: boolean,
): PlanOpening {
  const { ask, answers } =
    typeof said === "string" ? { ask: said, answers: [] } : said;
  const drawn = answers.map((one) => withSketch(one, lax));
  eachOnce(drawn.map((one) => one.label));
  noOnesWords([ask, ...drawn.flatMap(wordsOf)], on.signals);
  return { ask, answers: drawn };
}

function waysOf(
  { ask, parts, ways }: z.infer<typeof waysSchema>,
  on: On,
  lax: boolean,
) {
  const kept = partsOf(parts, on);
  const drawn = ways.map((way) => wayOf(way, lax));
  eachOnce(drawn.map((one) => one.name));
  noOnesWords(
    [
      ask,
      ...Object.values(parts),
      ...drawn.flatMap((one) => [
        one.name,
        one.hint ?? "",
        one.build,
        ...one.lines,
        ...labelsOf(one.picture ?? ""),
        ...(one.details ?? []).flatMap((detail) => [
          detail.ask,
          ...detail.answers.flatMap(wordsOf),
        ]),
      ]),
    ],
    on.signals,
  );
  return { ask, parts: kept, ways: drawn };
}

function wayOf(way: PlanWay, lax: boolean): PlanWay {
  const { details, ...rest } = withSketch(way, lax);
  if (!details?.length) return rest;
  eachOnce(details.map((one) => one.ask));
  return {
    ...rest,
    details: details.map((one) => {
      eachOnce(one.answers.map((answer) => answer.label));
      return {
        ask: one.ask,
        answers: one.answers.map((answer) => withSketch(answer, lax)),
      };
    }),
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
