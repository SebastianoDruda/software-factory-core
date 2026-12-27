// What changes a card's issue: its text, what it keeps, its marks as
// labels, and closing it.

import { withKept } from "@software-factory/core";

import {
  type Card,
  type CardType,
  heldArgs,
  labelArgs,
  stuckArgs,
  typeEdit,
  withPlan,
} from "../../cards/cards.ts";
import type { CardTexts } from "./card-texts.ts";
import type { SeenBoard } from "./seen-board.ts";

export type Changing = {
  find: (number: number) => Promise<{ card: Card }>;
  // The board as last read: kept up to date, or dropped where labels change.
  seen: SeenBoard;
  gh: (args: string[]) => Promise<string>;
  edit: (number: number, args: string[]) => Promise<void>;
  body: (number: number) => Promise<string>;
  // What a card says, written with the pictures it names.
  written: CardTexts;
  repo: string[];
};

export type Kept = Parameters<typeof withKept>[1];

// The card's text, changed by `change`, written back when it differs.
async function editBody(
  on: Changing,
  number: number,
  change: (body: string) => string,
): Promise<void> {
  const body = await on.body(number);
  const written = change(body);
  if (written !== body) await on.edit(number, ["--body", written]);
}

export async function writePlan(
  on: Changing,
  number: number,
  plan: string,
): Promise<void> {
  await editBody(on, number, (body) => withPlan(body, plan));
  await on.written.body(number, await on.body(number));
}

// A new title and text for the card, in place of its own.
export async function rewrite(
  on: Changing,
  number: number,
  title: string,
  body: string,
): Promise<void> {
  await on.edit(number, ["--title", title, "--body", body]);
  await on.written.body(number, body);
}

// Closed on GitHub: not planned, or done already (completed).
export async function close(
  on: Changing,
  number: number,
  why: string,
): Promise<void> {
  const reason = ["--reason", why === "done" ? "completed" : "not planned"];
  await on.gh(["issue", "close", String(number), ...on.repo, ...reason]);
  on.seen.change(number, () => ({ closed: true }));
}

// The card's piece of work: what it keeps in its text, and the label of the
// team's stage that holds it.
export async function keepWork(
  on: Changing,
  number: number,
  kept: Kept,
  held: string | null,
): Promise<void> {
  const { card } = await on.find(number);
  on.seen.forget(number);
  await editBody(on, number, (body) => withKept(body, kept));
  for (const args of heldArgs(number, card.labels, held, on.repo))
    await on.gh(args);
}

// The card's type as a label (made when GitHub has none of that name); its
// other type labels come off.
export async function setType(
  on: Changing,
  number: number,
  type: CardType | null,
): Promise<void> {
  const { card } = await on.find(number);
  on.seen.forget(number);
  if (type) await on.gh(labelArgs(type, on.repo));
  const edit = typeEdit(card.labels, type);
  if (edit.length > 0) await on.edit(number, edit);
}

// The stuck mark as a label (made when GitHub has none of that name).
export async function markStuck(
  on: Changing,
  number: number,
  stuck: boolean,
): Promise<void> {
  const { card } = await on.find(number);
  on.seen.forget(number);
  for (const args of stuckArgs(number, card.labels, stuck, on.repo))
    await on.gh(args);
}
