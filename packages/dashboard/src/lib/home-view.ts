// What Home shows of what waits for the team (Needs you) and of the open
// explorations, worked out from what the server sends. Kept apart from the
// page so it is checked on its own.

import type { TFunction } from "i18next";
import type {
  ExplorationRow,
  ProductView,
  SignalRow,
  WorkView,
} from "../api/client.ts";
import type { SortGroup } from "../api/schemas/signals.ts";
import { agoOf } from "./signals-view.ts";
import { titleShown } from "./exploration-title.ts";
import { kindOf, reasonOf } from "./stuck-view.ts";
import { ENGLISH } from "../i18n/messages.ts";

type Words = TFunction;

export type HomeInput = {
  work: WorkView | null;
  // The new signals, newest first.
  signals: SignalRow[];
  // Sieve's tickets.
  groups: SortGroup[];
  // What waits for a person in Signals.
  waiting: number;
  // The explorations not handed off yet.
  exploring: ExplorationRow[];
  products: ProductView[];
  // The explorations or the signals could not be read: their widget says so,
  // never that there are none.
  unread?: { exploring: boolean; signals: boolean };
};

// The kinds of rows in Needs you, in their order.
export const WAITING_KINDS = [
  "off",
  "decide",
  "question",
  "review",
  "handoff",
  "key",
  "sort",
] as const;
export type WaitingKind = (typeof WAITING_KINDS)[number];

export type WaitingItem = {
  id: string;
  kind: WaitingKind;
  title: string;
  about: string;
  // The card, exploration or product it is about, for what its button does.
  number: number | null;
  exploration: string | null;
  key: { product: string; key: string } | null;
};

const item = (
  kind: WaitingKind,
  id: string,
  title: string,
  about: string,
  more: Partial<WaitingItem> = {},
): WaitingItem => ({
  id: `${kind}-${id}`,
  kind,
  title,
  about,
  number: null,
  exploration: null,
  key: null,
  ...more,
});

// How many open explorations Home shows as tiles.
const TILES = 2;

// The latest open explorations, newest first (X-12 before X-9).
export const tilesOf = (exploring: ExplorationRow[]): ExplorationRow[] =>
  [...exploring]
    .sort((a, b) => b.id.localeCompare(a.id, undefined, { numeric: true }))
    .slice(0, TILES);

export type Waits = {
  // The Open explorations widget is on Home, so its tiles say what they wait
  // for.
  tiles: boolean;
  now?: Date;
};

export function waitingOf(
  input: HomeInput,
  { tiles, now = new Date() }: Waits,
  m: Words = ENGLISH,
): WaitingItem[] {
  return [
    ...offRows(input.work, m),
    ...decideRows(input.work, now, m),
    ...questionRows(input.exploring, tiles, m),
    ...reviewRows(input.work, m),
    ...handOffRows(input.exploring, m),
    ...keyRows(input.products, m),
    ...sortRows(input, m),
  ];
}

const openCards = (work: WorkView | null) =>
  (work?.cards ?? []).filter((card) => !card.closed);

// Bolt is off while cards wait to be built.
function offRows(work: WorkView | null, m: Words): WaitingItem[] {
  if (!work || work.builder.on) return [];
  const count = openCards(work).filter(
    (card) => card.stage === "todo" && !card.planned,
  ).length;
  return count > 0
    ? [
        item(
          "off",
          "bolt",
          m("home.needs.off"),
          m("home.needs.cardsWait", { count }),
        ),
      ]
    : [];
}

// The builder's questions, then the cards it got stuck on.
function decideRows(work: WorkView | null, now: Date, m: Words): WaitingItem[] {
  const since = new Map(
    openCards(work).map((card) => [card.number, card.sign?.since ?? null]),
  );
  const row = (
    number: number,
    title: string,
    about: string,
    at: string | null,
  ) =>
    item(
      "decide",
      String(number),
      title,
      at ? m("home.needs.since", { about, ago: agoOf(at, now, m) }) : about,
      { number },
    );
  const asked = new Set((work?.asking ?? []).map((one) => one.number));
  return [
    ...(work?.asking ?? []).map((one) =>
      row(
        one.number,
        one.title,
        m("home.needs.decision"),
        since.get(one.number) ?? null,
      ),
    ),
    ...(work?.stuck ?? [])
      .filter((one) => !asked.has(one.number))
      .map((one) =>
        row(
          one.number,
          one.title,
          // A few words, so how long stays in sight; the window says why.
          one.halt
            ? reasonOf(one, m).replace(/\.$/, "")
            : m(`builder.kind.${kindOf(one)}`),
          one.since,
        ),
      ),
  ];
}

// An exploration waiting for an answer whose tile Home does not show.
function questionRows(
  exploring: ExplorationRow[],
  tiles: boolean,
  m: Words,
): WaitingItem[] {
  const shown = new Set(tiles ? tilesOf(exploring).map((row) => row.id) : []);
  return exploring
    .filter((row) => row.line && !row.busy && !shown.has(row.id))
    .map((row) =>
      item(
        "question",
        row.id,
        titleShown(row.title, m),
        m("home.needs.question"),
        {
          exploration: row.id,
        },
      ),
    );
}

// A card in Review that waits for a person: nothing merges or settles it.
function reviewRows(work: WorkView | null, m: Words): WaitingItem[] {
  const asked = new Set(
    [...(work?.asking ?? []), ...(work?.stuck ?? [])].map((one) => one.number),
  );
  return openCards(work)
    .filter(
      (card) =>
        card.stage === "review" && !card.merging && !asked.has(card.number),
    )
    .map((card) =>
      item(
        "review",
        String(card.number),
        card.title,
        m(card.conflict ? "home.needs.clash" : "home.needs.look"),
        { number: card.number },
      ),
    );
}

function handOffRows(exploring: ExplorationRow[], m: Words): WaitingItem[] {
  return exploring.flatMap((row) =>
    row.handOff
      ? [
          item(
            "handoff",
            row.id,
            titleShown(row.title, m),
            row.handOff.running
              ? m("home.needs.finishing")
              : m("home.needs.unfinished", { count: row.handOff.parts }),
            { exploration: row.id },
          ),
        ]
      : [],
  );
}

// A key or a test account a product still needs from the owner.
function keyRows(products: ProductView[], m: Words): WaitingItem[] {
  return products.flatMap((product) =>
    product.setup
      .filter((need) => !need.set && !need.hidden)
      .map((need) =>
        item(
          "key",
          `${product.id}-${need.key}`,
          need.name,
          m("home.needs.key", { product: product.name }),
          { key: { product: product.id, key: need.key } },
        ),
      ),
  );
}

function sortRows(input: HomeInput, m: Words): WaitingItem[] {
  return input.waiting > 0
    ? [
        item(
          "sort",
          "signals",
          m("home.signalsWaiting", { count: input.waiting }),
          input.signals[0]?.text ?? "",
        ),
      ]
    : [];
}
