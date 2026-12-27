// A card put on the board: a new one, or an issue made earlier.

import type { Stage } from "../../api.ts";
import type { Card } from "../../cards/cards.ts";
import type { Cli } from "../../github-cli.ts";
import type { CardTexts } from "./card-texts.ts";
import type { GitHubBoard } from "./cards.ts";
import { cardOf, type Project } from "./items.ts";
import {
  addToBoard,
  type Place,
  putInStage,
  type Waiting,
} from "./on-board.ts";
import type { SeenBoard } from "./seen-board.ts";

export type Adding = {
  cli: Cli;
  board: GitHubBoard;
  owner: string;
  waiting: Waiting;
  repo: string[];
  gh: (args: string[]) => Promise<string>;
  written: CardTexts;
  // The items of the cards made here (cards.ts).
  added: Map<number, Place>;
  seen: SeenBoard;
  project: () => Promise<Project>;
  listed: (number: number) => Promise<Card | undefined>;
  issueUrl: (number: number) => Promise<string>;
};

export type Made = (issue: { number: number; url: string }) => void;

// A new card in the stage asked for: the issue, told to `made` at once,
// added to the board and put in its column.
export async function createCard(
  on: Adding,
  { title, body, stage }: { title: string; body: string; stage: Stage },
  made: Made,
): Promise<Card> {
  const label = on.board.label === "*" ? [] : ["--label", on.board.label];
  const url = (
    await on.gh([
      "issue",
      "create",
      ...on.repo,
      "--title",
      title,
      "--body",
      body,
      ...label,
    ])
  ).trim();
  const number = Number(/\/issues\/(\d+)/.exec(url)?.[1]);
  made({ number, url });
  await on.written.body(number, body);
  const place = await itemOfNew(on, number, url);
  on.added.set(number, place);
  await putInStage(on.cli, on.board, place, stage);
  const card: Card = {
    number,
    title,
    stage,
    column: on.board.stages[stage],
    url,
    labels: label.slice(1),
    closed: false,
    waitsFor: [],
  };
  on.seen.put(card);
  return card;
}

// An issue made earlier, to be a card: already on the board, or added now
// and remembered by its item, as a card made here is (a board read right
// after may not list it yet).
export async function bringCard(
  on: Adding,
  number: number,
): Promise<{ url: string }> {
  const known = on.added.has(number);
  const listed = known
    ? undefined
    : (on.seen.card(number) ?? (await on.listed(number)));
  if (listed) return { url: listed.url };
  const url = await on.issueUrl(number);
  if (!known) on.added.set(number, await itemOfNew(on, number, url));
  return { url };
}

// The issue put on the board, its item found there (on-board.ts).
function itemOfNew(on: Adding, number: number, url: string): Promise<Place> {
  const to = {
    owner: on.owner,
    board: on.board.board,
    waiting: on.waiting,
  };
  return addToBoard(on.cli, to, { number, url }, async () => {
    const project = await on.project();
    const item = project.items.find(
      (one) => cardOf(one, on.board)?.number === number,
    );
    return { projectId: project.id, itemId: item?.id ?? null };
  });
}
