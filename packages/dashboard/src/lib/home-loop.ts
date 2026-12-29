// The loop on Home: from what came in to what is done, each stage with its
// count and its latest two.

import { titleShown } from "./exploration-title.ts";
import type { TFunction } from "i18next";

import type { HomeInput } from "./home-view.ts";
import { ENGLISH } from "../i18n/messages.ts";

type Words = TFunction;

export type Stage = {
  id: string;
  name: string;
  // Null for a stage of a team's own extension that holds no work yet: it
  // only shows where it sits.
  count: number | null;
  // What the count is ("new", "being explored", "to build, 10 to review").
  says: string;
  // The latest two.
  items: string[];
  href: string;
};

// A stage in the order of work, with the name of the extension that brings it
// and whether that one is Kobble's own.
export type Placed = {
  id: string;
  name: string;
  by: string;
  own: boolean;
};

// The loop: the stages in the order the team has them. The stages Kobble
// counts (signals, exploring, building, done) show while their extension is
// installed; a team's own stage shows where it sits, without a count.
export function loopOf(
  input: HomeInput,
  m: Words = ENGLISH,
  pages: TFunction = ENGLISH,
  order: Placed[] | null = null,
): Stage[] {
  const counted = countedStages(input, m, pages);
  if (!order) return counted;
  // A card is a piece of work; a team's stage holds the open ones it is
  // labelled with (Kobble counts its own stages from the board's columns).
  const piecesIn = (stage: string) =>
    (input.work?.cards ?? []).filter(
      (card) => !card.closed && card.stage !== "done" && card.held === stage,
    ).length;
  return order.flatMap((place): Stage[] => {
    const known = counted.find((stage) => stage.id === place.id);
    if (known) return [known];
    const pieces = piecesIn(place.id);
    return place.own
      ? []
      : [
          {
            id: place.id,
            name: place.name,
            count: pieces > 0 ? pieces : null,
            says:
              pieces > 0
                ? m("home.stages.pieces", { count: pieces })
                : place.by,
            items: [],
            href: "/marketplace",
          },
        ];
  });
}

function countedStages(input: HomeInput, m: Words, pages: TFunction): Stage[] {
  const cards = input.work?.cards ?? [];
  const open = cards.filter((card) => !card.closed);
  const building = open.filter(
    (card) => card.stage === "todo" || card.stage === "doing",
  );
  const review = open.filter((card) => card.stage === "review");
  const done = cards.filter((card) => card.closed || card.stage === "done");
  const two = (titles: string[]) => titles.slice(0, 2);
  return [
    {
      id: "signals",
      name: pages("shell.pages.signals"),
      count: input.waiting,
      says: m("home.stages.signalsWaiting"),
      items: two(input.signals.map((signal) => signal.text)),
      href: "/signals",
    },
    {
      id: "explore",
      name: pages("shell.pages.explore"),
      count: input.exploring.length,
      says: m("home.stages.exploring"),
      items: two(input.exploring.map((row) => titleShown(row.title, m))),
      href: "/planning",
    },
    {
      id: "build",
      name: pages("shell.pages.build"),
      count: building.length,
      says:
        review.length > 0
          ? m("home.stages.toBuildAndReview", { review: review.length })
          : m("home.stages.toBuild"),
      items: two([...review, ...building].map((card) => card.title)),
      href: "/factory",
    },
    {
      id: "done",
      name: m("home.stages.done"),
      count: done.length,
      says: m("home.stages.merged"),
      items: two(done.map((card) => card.title)),
      href: "/factory",
    },
  ];
}
