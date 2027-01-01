// What every card needs of the project (decision 1577): it can be set up on a
// fresh copy, and its products start. When the newest main itself fails that,
// no card can be built well, and each one repairing it alone is the same work
// again and again. So one card of its own repairs it, first in To do, and the
// card that met it waits behind it. A repair never waits for another one.

import { oneAtATime } from "../../../one-at-a-time.ts";
import { type CodeHostCall, directly } from "../../../code-host-calls.ts";
import type { Cards } from "../../../cards/cards.ts";
import { changedFiles } from "./checks.ts";
import type { LineTools } from "./line-tools.ts";
import { builtFiles } from "./run-folder.ts";
import type { Outcome } from "./walk.ts";

const NEEDS = {
  setUp: {
    title: "Repair: the project can't be set up on a fresh copy",
    what: "Setting up a fresh copy of the newest main fails: installing the packages, the tests' browser, or making a product ready.",
    proof:
      "A fresh copy of the project installs and gets ready with no step by hand.",
  },
  start: {
    title: "Repair: the products don't start on a fresh copy",
    what: "On the newest main, the products do not start in a copy of their own. Kobble tried twice.",
    proof: "Every product with a page starts in a fresh copy and answers.",
  },
} as const;
export type Need = keyof typeof NEEDS;

export const isRepair = (title: string): boolean =>
  Object.values(NEEDS).some((need) => need.title === title);

type Repairing = Pick<
  LineTools,
  "card" | "cards" | "codeHost" | "at" | "say" | "onActivity"
>;

// Thrown where the need is met in the middle of a step.
export class MainNeedsRepair extends Error {
  readonly need: Need;
  readonly output: string;
  constructor(need: Need, output: string) {
    super(NEEDS[need].what);
    this.need = need;
    this.output = output;
  }
}

// Whether what fails in the card's copy is the newest main's own fault: the
// card built nothing yet, and is no repair itself.
export async function isMainsOwn({
  card,
  codeHost,
  at,
}: Pick<Repairing, "card" | "codeHost" | "at">): Promise<boolean> {
  if (isRepair(card.title)) return false;
  const base = await codeHost.baseBranch();
  const changed = await changedFiles((await at.build()).path, base);
  return builtFiles(changed, card.number).length === 0;
}

// The card waits behind the repair, in To do again.
export async function repairFirst(
  tools: Repairing,
  need: Need,
  output: string,
  call: CodeHostCall = directly,
): Promise<Outcome> {
  const { card, cards, say, onActivity } = tools;
  const repair = await oneAtATime(`repair ${need}`, () =>
    call(() => repairCard(cards, need, output, card.number)),
  );
  onActivity(`Waiting for #${String(repair)}: ${NEEDS[need].title}`);
  await call(() => cards.dependOn(card.number, repair));
  await call(() =>
    say(
      `This card waits for #${String(repair)}. ${NEEDS[need].what} Bolt repairs that first, then this card goes on by itself. Nothing to do.`,
      "moved-back",
    ),
  );
  await call(() => cards.move(card.number, "todo"));
  return { kind: "left" };
}

// The open repair's number, or a new one's, first in To do.
async function repairCard(
  cards: Cards,
  need: Need,
  output: string,
  met: number,
): Promise<number> {
  const { title, what, proof } = NEEDS[need];
  const open = (await cards.list()).find(
    (one) => one.title === title && !one.closed,
  );
  if (open) return open.number;
  const text = [
    `${what} Card #${String(met)} met it before anything was built on it, so the fault is main's own.`,
    "```\n" + output.trim().slice(-LONGEST) + "\n```",
    "Repair the cause in the project, so no computer needs a step by hand. Other cards wait for this one. If it works when you try it, change nothing and say so.",
    `**It is repaired when:** ${proof}`,
  ].join("\n\n");
  const made = await cards.create(title, text, "todo");
  await cards.place?.(made.number, null);
  return made.number;
}
const LONGEST = 6000;
