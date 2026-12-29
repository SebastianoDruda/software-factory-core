// Run the checks on a card in Review (builder/open-lines-queue.ts), Stop, and
// the owner's own result on a line only a person can try. One run per card,
// never while the card is merged or resolved; only a person on the page, or
// Sprocket asking first, starts it.

import { logEvent } from "@software-factory/core";

import { optionalText, text } from "../../asked.ts";
import type { Cards } from "../../cards/cards.ts";
import type { Route } from "../../http.ts";
import { Refused } from "../../refused.ts";
import type { OpenRun } from "../../page-view.ts";
import { computerKind, targetsOf } from "./builder/open-lines.ts";
import { ownerNote } from "./builder/open-lines-note.ts";
import type { OpenLinesQueue } from "./builder/open-lines-queue.ts";
import { reviewedIn } from "./builder/review-note.ts";

export type OpenLines = {
  queue: Pick<OpenLinesQueue, "add" | "has" | "of" | "stop">;
  // This factory's name, so another computer's run is told apart.
  me: string | undefined;
  // This computer's name.
  computer: string;
};

export type OpenLinesTools = {
  cards: Cards;
  openLines: OpenLines;
  merging: (number: number) => boolean;
  // Takes the card for this computer; refused when another has it.
  take: (number: number) => Promise<void>;
  project?: string;
};

export function openLinesRoutes(
  tools: () => OpenLinesTools,
): Record<string, Route> {
  return {
    "POST /api/kobble/factory/open-lines": async (body) => {
      const line = optionalText(body, "line");
      return await run(tools(), numberOf(body), line);
    },
    "POST /api/kobble/factory/open-lines/stop": (body) => {
      const number = numberOf(body);
      tools().openLines.queue.stop(number);
      return { stopped: number };
    },
    "POST /api/kobble/factory/open-lines/result": async (body) => {
      const works = (body as { works?: unknown } | null)?.works;
      if (typeof works !== "boolean")
        throw new Refused("Say whether it works.");
      return await own(tools(), numberOf(body), text(body, "line"), works);
    },
  };
}

function numberOf(body: unknown): number {
  const number = Number((body as { number?: unknown } | null)?.number);
  if (!Number.isInteger(number)) throw new Refused("Say which card.");
  return number;
}

// The card's page in Review, not being merged.
async function reviewed({ cards, merging }: OpenLinesTools, number: number) {
  const card = await cards.show(number);
  if (card.stage !== "review")
    throw new Refused(`#${String(number)} is not in Review.`);
  if (merging(number))
    throw new Refused(`#${String(number)} is being merged: stop that first.`);
  const found = reviewedIn(card.comments);
  if (!found) throw new Refused(`#${String(number)} has no page to try.`);
  return found;
}

export async function run(
  tools: OpenLinesTools,
  number: number,
  line?: string,
): Promise<{ trying: number }> {
  const { queue } = tools.openLines;
  // Pressed twice: the one that runs goes on.
  if (queue.has(number)) return { trying: number };
  const { page } = await reviewed(tools, number);
  const lines = targetsOf(page, computerKind(), line);
  if (lines.length === 0)
    throw new Refused(
      `Nothing on #${String(number)} can be tried on this computer.`,
    );
  await tools.take(number);
  queue.add(number, lines);
  return { trying: number };
}

async function own(
  tools: OpenLinesTools,
  number: number,
  line: string,
  works: boolean,
): Promise<{ tried: number }> {
  if (tools.openLines.queue.has(number))
    throw new Refused(`Mimic is trying #${String(number)}: stop that first.`);
  const before = await reviewed(tools, number);
  const found = before.page.lines.find(
    (one) =>
      one.text === line &&
      one.person &&
      (one.result === "untried" || one.result === "partly"),
  );
  if (!found)
    throw new Refused("That line is not one that waits for your own try.");
  const { computer } = tools.openLines;
  await tools.cards.comment(
    number,
    ownerNote(before, line, {
      result: works ? "works" : "failed",
      saw: "",
      seen: { by: "owner", computer, kind: computerKind() },
    }),
  );
  logEvent({
    what: "checks-run.own",
    why: works ? "The owner saw it work" : "The owner saw it does not work",
    card: number,
    project: tools.project,
    outcome: works ? "works" : "failed",
  });
  return { tried: number };
}

// The buttons that change a card in Review, refused while Mimic tries it.
const CHANGING = [
  "/api/kobble/factory/change",
  "/api/kobble/factory/delete",
  "/api/kobble/factory/merge",
  "/api/kobble/factory/resolve",
];

export function notWhileTrying(
  routes: Record<string, Route>,
  has: (number: number) => boolean,
): Record<string, Route> {
  return Object.fromEntries(
    Object.entries(routes).map(([key, route]): [string, Route] => {
      if (!CHANGING.some((path) => key.endsWith(` ${path}`)))
        return [key, route];
      return [
        key,
        async (body, url) => {
          if (has(numberOf(body)))
            throw new Refused(
              `Mimic is trying #${String(numberOf(body))}: stop that first.`,
            );
          return await route(body, url);
        },
      ];
    }),
  );
}

export type OpenView = {
  // This computer: what a line may need.
  computer: string;
  kind: ReturnType<typeof computerKind>;
  run: OpenRun | null;
};
