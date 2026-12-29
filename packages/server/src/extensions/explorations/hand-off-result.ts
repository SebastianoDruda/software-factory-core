// What a hand-off made: its card (or, split, the first of its cards), and
// how the card in the chat tells the team. A hand-off whose estimate (estimate.ts) is
// over the team's limit makes its card as usual, marked Planned: it waits
// in To do, shown above it on the Factory page, until the team says Let in.

import {
  type Estimate,
  type Exploration,
  type HandOffState,
  reproText,
} from "@software-factory/core";

import type { Stage } from "../../api.ts";
import type { PastBuild } from "../../plugs/work.ts";
import { estimateLine, splitEstimate } from "./estimate.ts";
import type { SpecInput, SpecWriter } from "./spec-writer.ts";
import type { Waiting } from "../../cards/readiness.ts";
import { type HandOffPart, partsOf } from "./parts.ts";

// A card a hand-off left as it was, and where it is (hand-off-seen.ts).
export type LeftAlone = { number: number; stage: Stage | null };

// Handed off as a card (or, split, as several: the first is `issue`).
export type HandedOff = {
  issue: number;
  url: string;
  estimate: Estimate | null;
  // Longer than the team's limit: the card is Planned, not yet in line.
  planned?: boolean;
  parts?: { number: number; url: string }[];
  // The cards whose plan still leaves a decision to the owner, or is Kobble's
  // to fix: they wait in the backlog, not in To do (readiness.ts).
  waits?: Waiting;
  // Cards the hand-off left as they were, since the builder has them or
  // they are in To do already, and where each is (hand-off-seen.ts).
  leftAlone?: LeftAlone[];
  // Every card was past Backlog already: nothing was written, the
  // exploration counts as handed off.
  already?: boolean;
};

export type Written = {
  spec: string;
  estimate: Estimate | null;
  parts?: HandOffPart[];
};

export function withoutLater(exploration: Exploration): Exploration {
  const rest = { ...exploration };
  delete rest.later;
  return rest;
}

// The spec, written now with the last built cards to compare with, and its
// estimate taken off it; the short summary when it cannot be written.
export async function writeEstimated(
  write: SpecWriter | undefined,
  input: Omit<SpecInput, "past">,
  past: (() => Promise<PastBuild[]>) | undefined,
): Promise<Written> {
  const builds = past ? await past().catch(() => [] as PastBuild[]) : [];
  const text = await write?.({ ...input, past: builds });
  if (!text) return { spec: input.summary, estimate: null };
  const { text: whole, parts } = partsOf(text);
  return { ...splitEstimate(whole), ...(parts.length > 0 ? { parts } : {}) };
}

// The card's text: the spec, its estimate in words, how to reproduce each
// bug it heard from a test, and the hidden mark.
export function cardText(
  written: Written,
  exploration: Exploration,
  prototype: string | undefined,
): string {
  const told = written.estimate ? `\n\n${estimateLine(written.estimate)}` : "";
  const repros = exploration.heard.flatMap((one) =>
    one.repro ? [`\n\n${reproText(one.repro)}`] : [],
  );
  const explored = `Explored in ${exploration.id}: read \`factory/kobble/explorations/${exploration.id}/\` (conversation.md, board.json, pictures/) when the card leaves something open.`;
  const mark = `<!-- factory:kobble exploration=${exploration.id} prototype=${prototype ?? "none"} -->`;
  return `${written.spec}${told}${repros.join("")}\n\n${explored}\n\n${mark}`;
}

// How a hand-off ended, as the card in the chat says it. A card that waits
// for an answer comes first: it is not in line, whatever else is true.
export function outcomeOf(handed: HandedOff): HandOffState {
  const [asking] = handed.waits ?? [];
  if (asking && "kobble" in asking)
    return { state: "kobbles", card: asking.number };
  if (asking)
    return {
      state: "question",
      card: asking.number,
      question: asking.question,
    };
  const card = handed.issue;
  if (handed.planned) return { state: "planned", card };
  const building = (handed.leftAlone ?? []).some(
    (one) => one.number === card && one.stage !== "todo",
  );
  return {
    state: "done",
    card,
    ...(handed.parts ? { parts: handed.parts.length } : {}),
    ...(building ? { building } : {}),
  };
}
