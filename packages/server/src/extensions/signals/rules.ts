// What Signals does without a person, decided in code, so no text a team can
// change loosens it: which tickets Doodle plans, and which planned bug may go
// to Bolt by itself.

import { createHash } from "node:crypto";

import type { KobbleSignal } from "@software-factory/core";

import { touched } from "./sieve-deps.ts";
import type { SortGroup } from "./sorter-helpers.ts";

// How many planned wishes wait at a time.
export const MOST_WISHES = 5;
// How many open tickets wait with what Doodle asks first.
export const MOST_OPENINGS = 3;

// What a plan was made from: it is stale once this changes.
export const wordsKey = (group: SortGroup): string =>
  createHash("sha1")
    .update([group.title, group.detail, group.tryOut?.at ?? ""].join("\n"))
    .digest("hex")
    .slice(0, 16);

export const planKind = (group: SortGroup): "wish" | "bug" =>
  group.type === "bug" ? "bug" : "wish";

// A clear bug Sieve still has to try out.
export const wantsTryOut = (group: SortGroup): boolean =>
  group.way === "clear" &&
  group.type === "bug" &&
  !group.tryOut &&
  !group.held &&
  !group.takenBack &&
  group.card === null &&
  group.exploration === null &&
  !!group.ticket?.number &&
  group.signals.length > 0;

// Sieve found no single answer; so is a wish from before Sieve said the way.
export const isOpen = (group: SortGroup): boolean =>
  group.way === "open" || (group.way === undefined && group.type !== "bug");

// Nobody and nothing has taken it on yet.
const untaken = (group: SortGroup): boolean =>
  !group.plan &&
  group.card === null &&
  group.exploration === null &&
  !group.takenBack &&
  group.signals.length > 0;

// An open one Doodle thinks ahead for: ways to pick from, or the question to
// explore, once.
export const wantsOpening = (group: SortGroup): boolean =>
  untaken(group) && isOpen(group) && !group.opening;

// A ticket Doodle plans now: a clear bug that was tried (seen, or it could
// not be tried), or a small one with one obvious answer. One from another
// computer is that computer's; one the same as an open card or exploration
// needs none; one with a plan, also a dropped one, is left.
export const wantsPlan = (group: SortGroup): boolean =>
  untaken(group) &&
  (group.way === "easy" ||
    (group.way === "clear" &&
      (group.tryOut?.state === "seen" || group.tryOut?.state === "could-not")));

// A planned wish, or one asking, waits for a person.
export const waitingWishes = (groups: readonly SortGroup[]): number =>
  groups.filter(
    (one) => one.plan?.kind === "wish" && one.plan.state !== "dropped",
  ).length;

// An open one asking its first question waits for a person too.
export const waitingOpenings = (groups: readonly SortGroup[]): number =>
  groups.filter((one) => one.opening && !one.plan && one.exploration === null)
    .length;

// Why a planned bug waits for a person, where the ticket does not show it.
export type Wait = "outside" | "elsewhere" | "unsure" | "unseen" | "untold";

// Where the team itself writes; all else is text from outside the team.
const TEAMS: ReadonlySet<KobbleSignal["source"]> = new Set([
  "note",
  "test",
  "backlog",
]);

// A bug nothing about the ticket keeps from going by itself. A person who
// edited, moved, stopped or took it back had a hand in it; Sieve not having
// seen it happen (not-seen) or trying it now keeps it too.
const handled = (group: SortGroup): boolean =>
  Boolean(group.takenBack) || Boolean(group.held) || touched(group);

const unclaimed = (group: SortGroup): boolean =>
  !!group.ticket?.number &&
  group.card === null &&
  group.exploration === null &&
  group.signals.length > 0;

const free = (group: SortGroup): boolean =>
  group.type === "bug" &&
  (group.way === "clear" || group.way === "easy") &&
  unclaimed(group) &&
  !handled(group) &&
  [undefined, "seen", "could-not"].includes(group.tryOut?.state);

// Planned as a bug's fix, with no question asked and nothing to pick.
const plannedFix = (group: SortGroup): boolean =>
  group.plan?.state === "planned" &&
  group.plan.kind === "bug" &&
  !group.plan.ways &&
  group.plan.answers.length === 0;

// Somebody outside the team wrote an issue it came from. Who may write to the
// repository is the code host's to say (authors.ts), never an issue's text.
export const fromOutside = (signals: readonly KobbleSignal[]): boolean =>
  signals.some((one) => one.issue?.team === false);

// The issues whose author is not known yet.
export const unknownAuthors = (
  signals: readonly KobbleSignal[],
): KobbleSignal[] =>
  signals.filter((one) => one.issue && one.issue.team === undefined);

// Planned from the words as they are, and since Doodle says how sure it is
// (a plan made before is made once more first).
const standing = (group: SortGroup): boolean =>
  free(group) &&
  plannedFix(group) &&
  group.plan?.of === wordsKey(group) &&
  group.plan.cause !== undefined;

const onlyUsersSaw = (
  group: SortGroup,
  signals: readonly KobbleSignal[],
): boolean =>
  group.tryOut?.state !== "seen" &&
  signals.every((one) => !TEAMS.has(one.source));

// Why a bug with a plan made from these words waits; null: nothing here says
// so, or it has no such plan. `untold`: its author could not be told.
export function waitsBecause(
  group: SortGroup,
  signals: readonly KobbleSignal[],
  untold: boolean,
): Wait | null {
  if (!standing(group)) return null;
  if (fromOutside(signals)) return "outside";
  if (group.plan?.here === false) return "elsewhere";
  if (group.plan?.cause === "unknown") return "unsure";
  if (onlyUsersSaw(group, signals)) return "unseen";
  return untold ? "untold" : null;
}

// Whether all but the authors lets a planned bug go without a person.
// `signals`: the ticket's own, all of them.
export const couldGo = (
  group: SortGroup,
  signals: readonly KobbleSignal[],
): boolean =>
  standing(group) &&
  signals.length === group.signals.length &&
  waitsBecause(group, signals, false) === null;

// Whether a planned bug may go without a person.
export const mayGo = (
  group: SortGroup,
  signals: readonly KobbleSignal[],
): boolean => couldGo(group, signals) && unknownAuthors(signals).length === 0;

// A bug that may go by itself but for its plan: made from other words, or
// before Doodle said how sure it is.
export const plansAgain = (
  group: SortGroup,
  signals: readonly KobbleSignal[],
): boolean =>
  free(group) &&
  plannedFix(group) &&
  !fromOutside(signals) &&
  (group.plan?.of !== wordsKey(group) || group.plan.cause === undefined);
