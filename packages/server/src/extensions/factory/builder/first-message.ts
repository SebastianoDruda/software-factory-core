// What an agent step is told first: its short page (build/ or try-it/, the
// project's own on top), the card, and the facts it can't know, only those
// that apply. Nothing here says how to go about the work.

import { join } from "node:path";

import { branchOf } from "../../../cards/cards.ts";
import { type GuideFile, writeGuide } from "../../../skill-folder.ts";
import { FACTORY_FOLDER } from "@software-factory/core";
import { pageFileOf } from "./page-file.ts";
import { type StepKind, WORDS } from "./step-tools.ts";

// Where a step's pages are written for its session to read.
export const guideFolderOf = (copy: string, step: StepKind) =>
  join(copy, FACTORY_FOLDER, "scratch", "guides", step);

export type FirstMessage = {
  step: StepKind;
  card: { number: number };
  copy: string;
  // The step's files (skill-folder.ts).
  guide: GuideFile[];
  // Pages written beside them that a fact names (products-built.ts).
  beside?: GuideFile[];
  // What this step is for, when it is not the whole card: a clash, red
  // tests.
  task?: { says: string };
  // The card as it stands, with its conversation.
  cardText: string;
  // Facts for this step, each a section of its own; empty ones are left out.
  facts: string[];
  // What came back from the step before.
  report?: string | null;
};

const body = (text: string) =>
  text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "").trim();

// The one page a step is given whole: how a person uses an app.
const READ_AT_ONCE = "docs/like-a-person.md";

// The page itself, and where the pages it names are.
function guideSection({
  step,
  copy,
  guide,
  beside = [],
}: FirstMessage): string {
  const folder = guideFolderOf(copy, step);
  writeGuide([...guide, ...beside], folder);
  const [skill, ...pages] = guide;
  const read = pages.filter((one) => one.name === READ_AT_ONCE);
  const where = pages
    .filter((one) => !read.includes(one))
    .map((one) => `\`${join(folder, one.name)}\``)
    .join(", ");
  return [
    body(skill?.text ?? ""),
    ...read.map((one) => body(one.text)),
    where ? `The pages: ${where}.` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

function cantKnow({ card, copy, step }: FirstMessage): string {
  const page = pageFileOf(copy, card.number);
  const pageLine =
    step === "open"
      ? "- `result` records what you saw of a line. You write no page: Kobble puts your results on the card's."
      : `- The card's page is \`${page}\`; \`note\` writes it. Its pictures go beside it, named \`issue-${String(card.number)}-<what>.png\`.`;
  return `## What you can't know

- Your copy is \`${copy}\`, on branch \`${branchOf(card.number)}\`. Other cards are built at the same time in other copies: never touch theirs, and never stop a program you didn't start.
${pageLine}
- The factory does every push and everything on GitHub: commit, never \`git push\` or \`gh\`. Never begin a command with \`cd\`.
- Try things in \`${join(copy, FACTORY_FOLDER, "scratch")}\`, which git ignores; a folder outside your copy is refused.
- A fault you notice beside this card and leave gets its own card, unless \`npx software-factory card list\` has it: \`card new <title> --body-file <file> --found-while ${String(card.number)}\`. Three at most; no wishes or taste.`;
}

// The card above is all of it, so no step stands or falls with reading it
// again. Another card may hold part of the work: then a person is asked
// (Mimic says it with its word).
function readingCards({ step, card }: FirstMessage): string {
  const number = String(card.number);
  const stop = step === "build" ? "ask" : "needs you";
  return `## Reading cards

What stands above is all of card #${number}: its title, text and conversation, as the factory read them for you.
Don't read it again with \`npx software-factory card show\`.
A read of it that cannot connect to GitHub is no reason to stop.
Another card is read with \`npx software-factory card show <number>\`, several together with \`card show <number> <number> …\`. When that cannot connect to GitHub, end with \`${stop}\` and say which card you could not read,
unless card #${number} itself makes clear that the other one is only background:
then carry on, and say on the card's page what you could not read.
When in doubt, end with \`${stop}\`.`;
}

function endSection({ step }: FirstMessage): string {
  const words = WORDS[step].map((one) => "`" + one + "`").join(", ");
  return `## Your answer

Call \`done\` with one word (${words}) as your last act, or \`ask\` when a person is needed. Kobble reads only that word, the ticks on the page and your question, never your last words.`;
}

export function firstMessage(message: FirstMessage): string {
  const { task, report, cardText, facts } = message;
  return [
    "You are the software factory, started on the owner's computer while nobody watches.",
    guideSection(message),
    task ? `## This time\n\n${task.says}` : "",
    report ? `## What came back to this step\n\n${report}` : "",
    cardText,
    readingCards(message),
    cantKnow(message),
    ...facts,
    endSection(message),
  ]
    .filter(Boolean)
    .join("\n\n");
}
