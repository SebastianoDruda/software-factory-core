// One card of the Factory page, opened beside the board: its plan, what it
// is about, the conversation with the builder (who said what, the factory's
// notes in words), the pull request, and its type, which can be changed;
// a card not wanted any more is deleted (closed, off the board).

import { basename, dirname } from "node:path";

import type { Route } from "../../http.ts";
import { field } from "../../asked.ts";
import { branchOf } from "../../cards/cards.ts";
import { fixMarks } from "../../cards/fix-labels.ts";
import {
  readStatus,
  tryingElsewhere,
  withoutStatus,
} from "./builder/build-status.ts";
import { computerKind } from "./builder/open-lines.ts";
import {
  type OpenLines,
  openLinesRoutes,
  type OpenView,
} from "./open-lines-routes.ts";
import { waitingPause } from "./builder/decide.ts";
import {
  type Note,
  type PauseReason,
  readNote,
  stripMarker,
} from "./builder/protocol.ts";
import { reviewedIn, shownOf } from "./builder/review-note.ts";
import type { Page, Proven, TryWord } from "../../page-view.ts";
import { type PullRequests } from "../../code-host.ts";
import {
  aboutOf,
  type Cards,
  CARD_TYPES,
  type CardDetail,
  type CardType,
  planOf,
  typeOf,
} from "../../cards/cards.ts";
import { cardsFor, type TaskBoards } from "../../cards/cards-for.ts";
import { Refused } from "../../refused.ts";
import { backToTodo } from "./back-to-todo.ts";
import { guarded, readyFor } from "./card-guards.ts";
import { type CutOff, readRuns, runsFileIn } from "./builder/build-runs.ts";
import { copiesFolder } from "./builder/work-for.ts";
import { type Merges, mergeRoutes } from "./merge-routes.ts";
import type { TryIts } from "./try-it/run.ts";
import { tryItRoutes } from "./try-it/routes.ts";

export type CardPanel = {
  number: number;
  title: string;
  url: string;
  column: string;
  // In the builder's column: it cannot be deleted meanwhile.
  building: boolean;
  type: CardType | null;
  marks: ReturnType<typeof fixMarks>;
  // The team's line it is built on (its label chose it); none: the default.
  line: string | null;
  // What the card asks for, without the agreed plan; the plan apart.
  about: string;
  plan: string | null;
  // Where the work is, in a line, from the factory's last note.
  status: string;
  // Waiting for a pause to end (Claude's usage limit, GitHub's): when it
  // carries on by itself and why (none in a pause written before the
  // reason was kept); null when it does not wait.
  pause: { until: string; reason: PauseReason | null } | null;
  // The card's last build was cut off as Kobble ended, when and by what;
  // none when it was not, or a newer one ran.
  cutOff: CutOff | null;
  said: {
    by: "factory" | "person";
    author: string;
    // What kind of note the factory wrote (builder/protocol.ts); null for a
    // person's words.
    note: string | null;
    text: string;
    at: string;
  }[];
  // In Review and Done: the page as the last review-ready note holds it, how
  // much of it is ticked, and Try it's word. Merge asks first when the word
  // is "needs you" or "broken".
  page: Page | null;
  proven: Proven | null;
  verdict: TryWord | null;
  // In Review: this computer, and Mimic's run on the card's open lines,
  // here or on another computer.
  openLines: OpenView | null;
  pullRequest: {
    url: string;
    state: string;
    draft: boolean;
    // Kobble merges it here (where the code lives on this computer); on
    // GitHub people merge on its own page.
    canMerge: boolean;
  } | null;
};

const STATUS: Partial<Record<Note, string>> = {
  question: "The coach asks you something about the plan",
  "plan-agreed": "The plan is agreed: move it to To do to build it",
  blocked: "The builder stopped and waits for your answer",
  failed: "The builder could not finish: comment to let it try again",
  started: "The builder is building it",
  progress: "The builder is building it, session by session",
  "moved-back": "Moved back to To do",
  "review-ready": "Built: the pull request is ready for your review",
  tried: "Built, and you tried it: ready to merge",
  merged: "Built and merged by itself",
  fixed: "Review comments answered",
  "checks-failed": "Built, but some checks still fail",
  "out-of-sessions":
    "Not finished after its sessions: continue to give it more",
  paused: "Paused; it carries on by itself",
  held: "Paused by you: resume it, or put it back in To do",
  halted: "Not merged yet: nothing is asked of you",
  mending: "Red in the merge line",
};

export function factoryCardRoutes(
  factory: string,
  // Where work is tracked: the trackers' cards (the `tasks` slot).
  boards: TaskBoards,
  // Where the code lives: the card's pull request is there.
  codeHost: () => PullRequests,
  // The name of the team's line a card's labels choose (lines.ts).
  lineName: (labels: string[]) => string | null = () => null,
  {
    tries,
    merges = noBoard,
    openLines,
  }: {
    // The copies the owner tries a card's version in ("Try it").
    tries?: TryIts;
    // The merge queue of the connected board, and how a card is taken.
    merges?: () => Pick<Merges, "queue" | "take">;
    // Run the checks on the connected board's cards.
    openLines?: () => OpenLines;
  } = {},
): Record<string, Route> {
  const connected = () => {
    const found = cardsFor(factory, boards);
    if ("problem" in found) throw new Refused(found.problem);
    return found;
  };
  const routes: Record<string, Route> = {
    "GET /api/kobble/factory/card": async (_body, url) => {
      const number = Number(url.searchParams.get("number"));
      if (!Number.isInteger(number)) throw new Refused("Say which card.");
      const { cards } = connected();
      // Both at once: each is a call to GitHub.
      const [card, pr] = await Promise.all([
        cards.show(number),
        codeHost().find(branchOf(number)),
      ]);
      return panelOf(card, pr, {
        openLines: openViewOf(card, openLines),
        merges: codeHost().merge !== undefined,
        line: lineName(card.labels),
        cutOff: cutOffOf(factory, number),
      });
    },
    ...mergeRoutes(connected, codeHost, merges, readyFor(factory, codeHost)),
    ...typeRoute(connected),
    // Ask for a change: the owner's words on the card, and the card back in
    // To do; the builder walks its line again on the same branch and updates
    // the same pull request.
    "POST /api/kobble/factory/change": async (body) => {
      const asked = (body ?? {}) as { number?: unknown; text?: unknown };
      const text = typeof asked.text === "string" ? asked.text.trim() : "";
      if (!text) throw new Refused("Say what to change.");
      return await backToTodo(connected, codeHost, Number(asked.number), text);
    },
    "POST /api/kobble/factory/delete": async (body) => {
      const number = Number((body as { number?: unknown } | null)?.number);
      if (!Number.isInteger(number)) throw new Refused("Say which card.");
      const { cards } = connected();
      if (!cards.remove) throw new Refused("This board cannot delete cards.");
      await cards.remove(number);
      return { deleted: number };
    },
    ...(tries ? tryItRoutes(connected, codeHost, tries) : {}),
    ...runRoutes({ factory, connected, merges, openLines }),
  };
  return guarded(routes, { merges, openLines, tries });
}

// Run the checks, where the board's runs are known.
function runRoutes({
  factory,
  connected,
  merges,
  openLines,
}: {
  factory: string;
  connected: () => { cards: Cards };
  merges: () => Pick<Merges, "queue" | "take">;
  openLines: (() => OpenLines) | undefined;
}): Record<string, Route> {
  if (!openLines) return {};
  return openLinesRoutes(() => ({
    cards: connected().cards,
    openLines: openLines(),
    merging: (number) => merges().queue.has(number),
    take: (number) => merges().take(number),
    project: basename(dirname(factory)),
  }));
}

function cutOffOf(factory: string, number: number): CutOff | null {
  const runs = readRuns(runsFileIn(copiesFolder(dirname(factory))));
  return (
    runs.findLast((one) => one.card === number && !one.merge)?.cutOff ?? null
  );
}

// The card's run on its open lines: this computer's, else another's, as its
// status says.
function openViewOf(
  card: CardDetail,
  openLines: (() => OpenLines) | undefined,
): OpenView | null {
  if (card.stage !== "review" || !openLines) return null;
  let found: OpenLines;
  try {
    found = openLines();
  } catch {
    return null;
  }
  const { queue, me, computer } = found;
  const statuses = card.comments.flatMap((one) => readStatus(one.body) ?? []);
  const there = tryingElsewhere(statuses, me, new Date());
  return {
    computer,
    kind: computerKind(),
    run:
      queue.of(card.number) ?? (there ? { phase: "running", ...there } : null),
  };
}

function noBoard(): never {
  throw new Refused("Connect a board first: the builder works its cards.");
}

// The card's type, changed.
function typeRoute(connected: () => { cards: Cards }): Record<string, Route> {
  return {
    "POST /api/kobble/factory/type": async (body) => {
      const number = Number((body as { number?: unknown } | null)?.number);
      const asked = field(body, "type");
      const type = CARD_TYPES.find((one) => one === asked) ?? null;
      if (!Number.isInteger(number) || (asked !== "none" && !type))
        throw new Refused("Say which card and which type.");
      const { cards } = connected();
      if (!cards.setType) throw new Refused("This board cannot keep types.");
      await cards.setType(number, type);
      return { type };
    },
  };
}

function panelOf(
  card: CardDetail,
  pr: { url: string; state: string; draft: boolean } | null,
  shown: {
    openLines: OpenView | null;
    merges: boolean;
    line: string | null;
    cutOff: CutOff | null;
  },
): CardPanel {
  const plan = planOf(card.body);
  const about = aboutOf(card.body);
  const comments = withoutStatus(card.comments);
  const notes = comments.flatMap((c) => readNote(c.body) ?? []);
  const last = notes.at(-1);
  return {
    number: card.number,
    title: card.title,
    url: card.url,
    column: card.column,
    building: card.stage === "doing",
    type: typeOf(card.labels),
    marks: fixMarks(card.labels),
    line: shown.line,
    about,
    plan,
    status: (last && STATUS[last]) ?? (plan ? "Planned" : "Not planned yet"),
    pause: pauseShown(card, comments),
    cutOff: shown.cutOff,
    ...reviewPart(card, comments),
    openLines: shown.openLines,
    said: comments.map((c) => ({
      by: readNote(c.body) ? "factory" : "person",
      author: c.author,
      note: readNote(c.body),
      text: stripMarker(c.body),
      at: c.at,
    })),
    pullRequest: pr
      ? {
          url: pr.url,
          state: pr.state,
          draft: pr.draft,
          canMerge: shown.merges && pr.state === "OPEN" && !pr.draft,
        }
      : null,
  };
}

// In Review and Done: the card's page and what it proves.
function reviewPart(
  card: CardDetail,
  comments: CardDetail["comments"],
): Pick<CardPanel, "page" | "proven" | "verdict"> {
  const shown = card.stage === "review" || card.stage === "done";
  const thread = shown ? comments : [];
  return { page: reviewedIn(thread)?.page ?? null, ...shownOf(thread) };
}

// A card waits for a pause to end in Building, or in To do before it is
// taken.
export function pauseShown(
  card: Pick<CardDetail, "stage">,
  comments: CardDetail["comments"],
): CardPanel["pause"] {
  const waits = card.stage === "doing" || card.stage === "todo";
  const pause = waits ? waitingPause(comments, new Date()) : null;
  return pause
    ? { until: pause.until.toISOString(), reason: pause.reason }
    : null;
}
