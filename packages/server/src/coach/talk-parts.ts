// Small parts of a conversation with Claude Code (talk.ts), apart from it:
// what the coach's tools are called for the owner, why a turn failed, the
// map after the owner's own change, and where messages go.

import {
  type Claude,
  type ClaudeResult,
  CODEX_DOES_NOT_RUN,
  CODEX_STOPPED,
  CODEX_UNKNOWN_SETTING,
  type Refusal,
  type RunOptions,
} from "@software-factory/core";

import type { ChangeDraft, CoachMessage, Draft } from "../api.ts";
import { Refused } from "../refused.ts";
import { type KeptSteps, SHOWN, toolOf } from "./kept-steps.ts";
import { move, removeCard, writeCard } from "./map.ts";
import { COACH_HEADER } from "./setup-tools.ts";

// What a talk is made with.
export type TalkOptions = {
  claude: Claude;
  cwd: string;
  onChange: () => void;
  // Who stops in the words of a failed turn ("The coach" by default).
  who?: string;
  // What the turn's permissions refused, when it did (a bug of the
  // factory's, never the team's to settle).
  onRefused?: (refused: Refusal[]) => void;
  // A conversation to go on with, kept from before; `started` when it is
  // known whether Claude Code has it (otherwise: once the coach answered).
  kept?: {
    conversation: string;
    messages: CoachMessage[];
    map: Draft;
    started?: boolean;
  };
};

// The coach's own tools, in plain words for the owner.
const TOOL_LINES: Record<string, string> = {
  draw: "Drawing on the map",
  board: "Changing the board",
  configure: "Setting up the factory",
  list_personas: "Looking at the personas",
  add_persona: "Adding the persona",
  add_exploration: "Keeping the idea as a signal",
  park: "Keeping the idea as a signal",
  team_cards: "Looking at the team's cards",
};

// A line of what Claude Code does, as the owner sees it; null to skip.
export function plain(line: string): string | null {
  const tool = toolOf(line);
  if (tool) return TOOL_LINES[tool] ?? null;
  return SHOWN.test(line) ? line : null;
}

// Why Claude Code could not answer, in words the owner can act on.
export function problemOf(
  error: string,
  who = "The coach",
  // The program that ran, when it was not Claude Code.
  by?: "codex",
): string {
  // Already sorted out (codex-check.ts): what Codex printed, quoted in it, may
  // hold any of the words looked for below.
  if (
    error.includes(CODEX_DOES_NOT_RUN) ||
    error.includes(CODEX_STOPPED) ||
    error.includes(CODEX_UNKNOWN_SETTING)
  )
    return stopped(error, who);
  // Only starting the program itself: another missing file is shown as it is.
  if (/\bspawn .+ ENOENT\b/.test(error))
    return by === "codex"
      ? "Codex is not on this computer. Install it and sign in, then try again."
      : "Claude Code is not on this computer. Install it from claude.com/code and sign in, then try again.";
  if (/log ?in|auth|credential/i.test(error))
    return by === "codex"
      ? "Codex is not signed in. Run codex login in a terminal to sign in, then try again."
      : "Claude Code is not signed in. Run claude once in a terminal to sign in, then try again.";
  return stopped(error, who);
}

function stopped(error: string, who: string): string {
  // The reason may end its own sentence already.
  const why = error.trim().replace(/\.$/, "") || "no reason given";
  return `${who} stopped: ${why}. Try again.`;
}

// The owner's words as a message; with pictures, the words may be left out.
export function ownerMessage(text: string, pictures: string[]): CoachMessage {
  const said = text.trim();
  if (!said && pictures.length === 0) throw new Refused("Say something first.");
  const message: CoachMessage = { from: "owner", text: said };
  if (pictures.length > 0) message.pictures = pictures;
  return message;
}

// The newest message `which` picks, changed in place; false when none is.
export function rewriteLast(
  list: CoachMessage[],
  which: (message: CoachMessage) => boolean,
  change: (message: CoachMessage) => CoachMessage,
): boolean {
  const at = list.findLastIndex(which);
  if (at < 0) return false;
  list[at] = change(list[at] as CoachMessage);
  return true;
}

// A message no longer waiting to be taken in.
export function unmarked(message: CoachMessage): CoachMessage {
  const rest = { ...message };
  delete rest.waiting;
  return rest;
}

// The messages with `added` put in before the owner's words still waiting
// (at the end when none are).
export function placed(
  messages: CoachMessage[],
  ...added: CoachMessage[]
): CoachMessage[] {
  const waiting = messages.findIndex((m) => m.waiting);
  const at = waiting < 0 ? messages.length : waiting;
  return [...messages.slice(0, at), ...added, ...messages.slice(at)];
}

// The messages once the coach took in `taken`: what it had written `before`
// is its answer so far, then those words.
export function takenInto(
  messages: CoachMessage[],
  taken: CoachMessage[],
  before: string,
): CoachMessage[] {
  return placed(
    messages.filter((m) => !taken.includes(m)),
    ...(before ? [{ from: "coach" as const, text: before }] : []),
    ...taken.map(unmarked),
  );
}

// The messages after a turn: the words told into it wait no more, and after
// a Stop none do.
export function settled(
  messages: CoachMessage[],
  told: (CoachMessage | null)[],
  stopped: boolean,
): CoachMessage[] {
  const answered = new Set<CoachMessage | null>(told);
  return messages.map((m) => (answered.has(m) || stopped ? unmarked(m) : m));
}

// The map after the owner's own change.
export function changedMap(map: Draft, change: ChangeDraft): Draft {
  if ("move" in change) return move(map, change.move);
  if ("remove" in change) return removeCard(map, change.remove);
  if ("edit" in change) {
    const card = map.cards.find((c) => c.id === change.edit.id);
    if (!card) throw new Refused("There is no such card.");
    return writeCard(map, {
      ...card,
      title: change.edit.title ?? card.title,
      text: change.edit.text ?? card.text,
      confirmed: true,
    }).draft;
  }
  return writeCard(map, {
    area: change.add.area,
    title: change.add.title,
    ...(change.add.text ? { text: change.add.text } : {}),
    icon: "person",
    confirmed: true,
  }).draft;
}

// A run that throws is a turn that failed: never one left working, which
// nothing could stop.
export async function ran(
  claude: Claude,
  options: RunOptions,
): Promise<ClaudeResult> {
  try {
    return await claude.run(options);
  } catch (error) {
    return { ok: false, text: "", error: String(error) };
  }
}

// The turn's prompt: the words, and beside them what the coach cannot see.
export function withNotes(
  text: string,
  since: {
    stopped: boolean;
    ownerChanged: boolean;
    spokenIn: string | undefined;
  },
): string {
  const notes = [
    ...(since.stopped
      ? ["I stopped your last answer partway; it ends where you were cut off."]
      : []),
    ...(since.ownerChanged ? ["I changed the canvas myself; look at it."] : []),
    ...(since.spokenIn
      ? [
          `Said out loud, in ${since.spokenIn}: answer in ${since.spokenIn}, for being read aloud.`,
        ]
      : []),
  ];
  return notes.length > 0 ? `${text}\n\n(${notes.join(" ")})` : text;
}

// Where the coach's own tools answer. A talk without tools of its own (the
// support kobold) has no server.
export function toolServer(
  url: string,
  token: string,
): Pick<RunOptions, "mcp"> {
  if (!url) return {};
  return {
    mcp: { name: "setup", url, headers: { [COACH_HEADER]: token } },
  };
}

// What the turn's answer was, to keep: nothing when it failed.
export function replyOf(
  result: ClaudeResult,
  stopped: boolean,
  soFar: string,
  kept: KeptSteps | null,
): string {
  if (!result.ok && !stopped) return "";
  const latest = result.latest ?? result.text;
  return (stopped ? soFar : (kept?.answer(latest) ?? latest)).trim();
}
