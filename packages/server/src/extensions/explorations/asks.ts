// Doodle's questions in the chat (decisions 0029 and 0110): a question with
// two or three short answers to tap (which the board may show too,
// question-board.ts), a question only a sketch answers, or what the team will
// get (ready), shown under its message. A tap sends a normal message of the person's, so the chat, its
// conversation.md and Doodle's memory stay plain words; the question then
// folds to what was picked. A question stays open while the person asks or
// says something else, until it is tapped, Doodle asks another, or Doodle
// says their words answered it; what they'll get folds with their words, so
// an outdated Hand off never stays. Never answered twice.
// Each one shown and answered is in the usage log, for the study.

import { randomUUID } from "node:crypto";

import {
  type Ask,
  type Board,
  isQuestion,
  type KobbleStore,
} from "@software-factory/core";

import type { Talk } from "../../coach/talk.ts";
import { Refused, refuseAny } from "../../refused.ts";
import { waitingSketches } from "./drawings.ts";
import { boardAnswers, sketchShown } from "./question-board.ts";
import {
  answerAsk,
  answeredInOwnWords,
  openQuestion,
  sketchAnswered,
  questionShowing,
} from "./answering.ts";

type Chip = Extract<Ask, { kind: "answers" }>["chips"][number];

// How many answers a question has: two or three. How long each is stays
// Doodle's guide's advice (short enough to tap and read at a glance), never
// a refusal.
export const ASK_LIMITS = { chips: { min: 2, max: 3 } };

// What you'll get (ready): 2 to 4 lines, in the product's own words.
export const READY_LINES = { min: 2, max: 4 };

// The ready card as kept under Doodle's message: only the lines Doodle gave.
// Refused with why when the lines do not fit.
export function readyOf(lines: string[]): Ask {
  const given = lines.map((one) => one.trim()).filter(Boolean);
  const { min, max } = READY_LINES;
  if (given.length < min || given.length > max)
    refuseAny({ lines: `give ${String(min)} to ${String(max)} lines` });
  return {
    id: `ask-${randomUUID().slice(0, 8)}`,
    kind: "ready",
    lines: given,
  };
}

// What Doodle gives the `ask` tool.
export type Asked = {
  // `answered`: no new question, the team's words answered the open one.
  kind: "answers" | "sketch" | "ready" | "answered";
  question?: string;
  // The board's things that show the question too, and the answer
  // recommended (its label).
  shows?: string[];
  recommended?: string;
  about?: string;
  chips?: Chip[];
  several?: boolean;
  lines?: string[];
};

// The question as kept under Doodle's message, from what it gave; refused
// with why when it does not fit (too few or too many answers).
// `ready` is readyOf's, which needs the board.
export function askOf(asked: Asked, board: Board): Ask {
  if (asked.kind === "ready") return readyOf(asked.lines ?? []);
  const id = `ask-${randomUUID().slice(0, 8)}`;
  const question = asked.question?.trim() ?? "";
  const shows = asked.shows?.length ? asked.shows : undefined;
  const sayIt: Record<string, string> = question
    ? {}
    : { question: "say the question you ask" };
  if (asked.kind === "sketch") {
    refuseAny(
      shows ? sayIt : { ...sayIt, shows: "name the sketch that answers it" },
    );
    sketchShown(board, shows as string[]);
    return { id, kind: "sketch", question, shows: shows as string[] };
  }
  const given = shows ? boardAnswers(board, shows) : givenAnswers(asked);
  refuseAny({ ...sayIt, ...(shows ? {} : chipsRefused(given.chips)) });
  return answersAsk({ id, question, shows }, given, asked);
}

function answersAsk(
  ask: { id: string; question: string; shows: string[] | undefined },
  given: { chips: Chip[]; recommended?: string },
  asked: Asked,
): Ask {
  const { id, question, shows } = ask;
  const recommended = recommendedIn(given, asked.recommended);
  const about = asked.about?.trim();
  return {
    id,
    kind: "answers",
    question,
    ...(about ? { about } : {}),
    chips: given.chips,
    ...(shows ? { shows } : {}),
    ...(recommended ? { recommended } : {}),
    ...(asked.several && !shows ? { several: true } : {}),
  };
}

function givenAnswers(asked: Asked): { chips: Chip[]; recommended?: string } {
  const chips = (asked.chips ?? []).map((chip) => ({
    label: chip.label.trim(),
    ...(chip.line?.trim() ? { line: chip.line.trim() } : {}),
    ...(chip.icon ? { icon: chip.icon } : {}),
  }));
  return { chips };
}

// The label recommended: the one Doodle names, else the table's.
function recommendedIn(
  given: { chips: Chip[]; recommended?: string },
  asked: string | undefined,
): string | undefined {
  const named = asked?.trim();
  if (!named) return given.recommended;
  if (!given.chips.some((chip) => chip.label === named))
    throw new Refused("Recommend one of the answers, by its label.");
  return named;
}

// Why the answers do not fit: too few or too many, empty, or the same.
function chipsRefused(chips: Chip[]): Record<string, string> {
  const { min, max } = ASK_LIMITS.chips;
  const refused: Record<string, string> = {};
  if (chips.length < min || chips.length > max)
    refused["chips"] = `give ${String(min)} to ${String(max)} short answers`;
  if (chips.some((chip) => !chip.label))
    refused["label"] = "each answer needs its words";
  else if (new Set(chips.map((chip) => chip.label)).size < chips.length)
    refused["label"] = "each answer different";
  return refused;
}

// What the `ask` tool tells Doodle. The nudge: a turn that ends right after
// a tool with no words may be told it had no visible output, and Doodle then
// took the question for lost, apologised and asked again.
export const ASK_SHOWN =
  "It shows under your message, to tap: don't list the answers in your words. If you are told your response had no visible output, the question was shown.";
export const READY_SHOWN =
  "What they'll get shows under your message, with Hand off and Change something. Don't list it again.";
export const ASKED_ALREADY =
  "It is shown already, under your message. Don't ask it again.";
export const ONE_PER_ANSWER = "One question at a time: one is shown already.";
export const ASK_FOLDED = "The open question is marked as answered.";

const plain = (words: string) => words.trim().toLowerCase();

const labelsOf = (ask: Ask) =>
  ask.kind === "answers" ? ask.chips.map((chip) => chip.label).join("\n") : "";

// The same question, asked twice in one turn.
function sameAsk(one: Ask, other: Ask): boolean {
  return (
    plain(askWords(one)) === plain(askWords(other)) ||
    (labelsOf(one) !== "" && labelsOf(one) === labelsOf(other))
  );
}

// The very question that is still open, its answers too: shown again it
// would stand in the talk twice. With other answers it is a changed one.
function unchanged(one: Ask, other: Ask): boolean {
  return (
    plain(askWords(one)) === plain(askWords(other)) &&
    labelsOf(one) === labelsOf(other)
  );
}

// A question's words, without its answers.
export function askWords(ask: Ask): string {
  if (ask.kind === "ready") return ask.lines.join("\n");
  if (ask.kind === "result") return ask.result.join("\n");
  return ask.kind === "confirm" ? ask.statement : ask.question;
}

// What Doodle is told of a question still open when its turn starts, which
// it cannot know by itself.
export function stillOpen(ask: Ask): string {
  return `(Still open under your earlier message: “${askWords(ask)}”. Don't ask it again in the same words. If their words answered it and you ask nothing new, say so with ask, kind answered.)`;
}

// Doodle's questions in each exploration's chat: the one asked in the
// turn being written, put under that turn's answer once it is over (or as
// a message of its own when the answer said nothing), and the person's
// taps and words.
export class Asking {
  private readonly asked = new Map<string, { ask: Ask; from: number }>();
  private readonly on: {
    store: () => KobbleStore;
    talk: (id: string) => Talk;
    onChange: () => void;
    // The board moves to what shows the question.
    point: (id: string, thing: string) => void;
  };

  constructor(on: Asking["on"]) {
    this.on = on;
  }

  // The `ask` tool: kept for the answer being written, one per answer. The
  // same question again in the same turn is not asked twice: Claude Code may
  // nudge a turn that ended right after the tool ("no visible output"), and
  // Doodle then took it for a lost message, apologised and asked again (X-2
  // in Coval); another question is refused.
  ask(id: string, asked: Asked): string {
    if (asked.kind === "answered") return this.foldAnswered(id);
    const board = this.on.store().board(id);
    const ask = askOf(asked, board);
    this.refuseWhileWaiting(id);
    const kept = this.asked.get(id);
    if (kept) {
      if (sameAsk(kept.ask, ask)) return ASKED_ALREADY;
      throw new Refused(ONE_PER_ANSWER);
    }
    const open = this.open(id);
    if (open && unchanged(open, ask)) return ASKED_ALREADY;
    this.asked.set(id, { ask, from: this.on.talk(id).messages.length });
    return ask.kind === "ready" ? READY_SHOWN : ASK_SHOWN;
  }

  // The open question the team has not said anything about since it was
  // asked: the one thing that waits for them.
  private unheard(id: string): Ask | undefined {
    const talk = this.on.talk(id);
    const messages = [...talk.messages, ...talk.after];
    const at = messages.findLastIndex((one) => one.ask && !one.ask.answered);
    const said = messages.slice(at + 1).some((one) => one.from === "owner");
    return at < 0 || said ? undefined : messages[at]?.ask;
  }

  // The newest question still open in the chat.
  open(id: string): Ask | undefined {
    return openQuestion(this.on.talk(id));
  }

  // Doodle says the team's words answered the open question.
  private foldAnswered(id: string): string {
    if (this.unheard(id))
      throw new Refused("They have said nothing since you asked it.");
    answeredInOwnWords(this.at(id));
    this.on.onChange();
    return ASK_FOLDED;
  }

  // One question at a time: none waits in the chat for the team's first
  // word on it. What boards of before hold is only read, so nothing on them
  // waits.
  private refuseWhileWaiting(id: string): void {
    const earlier = this.unheard(id);
    if (!earlier || !isQuestion(earlier)) return;
    throw new Refused(
      `“${earlier.question}” is still waiting for the team. One question at a time: ask nothing more until it is answered.`,
    );
  }

  // A turn is over: its question goes under its answer; with no answer kept
  // (it failed), it is dropped.
  turnEnded(id: string, answered: boolean): void {
    const kept = this.asked.get(id);
    this.asked.delete(id);
    if (!kept || !answered) return;
    const talk = this.on.talk(id);
    const at = talk.messages.findLastIndex(
      (one, index) => index >= kept.from && one.from === "coach",
    );
    const { ask } = kept;
    // The new question takes the place of one still open. With no words
    // beside it, the box stands alone.
    answeredInOwnWords(this.at(id));
    if (at < 0) talk.post({ from: "coach", text: "", ask });
    else
      talk.rewrite(
        (one) => one === talk.messages[at],
        (one) => ({ ...one, ask }),
      );
    const shown = isQuestion(ask) ? ask.shows?.[0] : undefined;
    if (shown) this.on.point(id, shown);
  }

  // The person typed or said something in the chat: what they'll get folds
  // (a question stays open).
  personSaid(id: string): void {
    answeredInOwnWords(this.at(id), (ask) => !isQuestion(ask));
  }

  // A tap: checked, folded to what was picked, shown on the board, and any
  // other open question folds as answered in their own words.
  tapped(id: string, ask: string, picked: string[], change = false): void {
    answerAsk(this.at(id), ask, picked, change);
    answeredInOwnWords(this.at(id));
    this.on.onChange();
  }

  // Send on a sketch; whether it answered a question.
  sketchAnswered(id: string, thing: string, words: string): boolean {
    const asked = sketchAnswered(this.at(id), thing, words);
    if (asked) {
      answeredInOwnWords(this.at(id));
      this.on.onChange();
    }
    return asked;
  }

  // The question a thing of the board shows, if one does.
  showing(id: string, thing: string): Ask | undefined {
    return questionShowing(this.on.talk(id), thing);
  }

  // Hand-off waits for the team's first word on the open question; after
  // that, handing off leaves it behind.
  refuseOpenQuestion(id: string): void {
    const open = this.unheard(id);
    if (open && isQuestion(open))
      throw new Refused(
        `“${open.question}” is still waiting for the team's answer.`,
      );
    answeredInOwnWords(this.at(id));
  }

  // One question waits for the team at a time: a quick question in the
  // chat (asked in this turn, or one they have said nothing about yet) or a
  // choice on the board.
  waiting(id: string): boolean {
    return this.asked.has(id) || this.unheard(id) !== undefined;
  }

  // A new choice on the board, refused while a question waits in the chat.
  noQuestionWaiting(id: string): void {
    if (this.waiting(id) || waitingSketches(this.on.store().board(id))[0])
      throw new Refused(
        "A question already waits for the team. One question at a time: add it once that is answered, or change the one that waits (draw with its id).",
      );
  }

  private at(id: string) {
    return { store: this.on.store(), talk: this.on.talk(id), exploration: id };
  }
}
