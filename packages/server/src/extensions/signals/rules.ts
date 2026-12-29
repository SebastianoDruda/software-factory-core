// What Signals does without a person, decided in code, so no text a team can
// change loosens it: which tickets Doodle plans, and which planned bug may go
// to Bolt by itself.

import { createHash } from "node:crypto";

import { isReady } from "./ready.ts";
import { touched } from "./sieve-deps.ts";
import type { SortGroup } from "./sorter-helpers.ts";

// How many planned wishes wait at a time.
export const MOST_WISHES = 5;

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

// A ticket Doodle plans now: a clear bug that was seen, or a small one with
// one obvious answer. One from another computer is that computer's; one the
// same as an open card or exploration needs none; one with a plan, also a
// dropped one, is left.
export const wantsPlan = (group: SortGroup): boolean =>
  !group.plan &&
  group.card === null &&
  group.exploration === null &&
  !group.takenBack &&
  group.signals.length > 0 &&
  (group.way === "easy" ||
    (group.way === "clear" && group.tryOut?.state === "seen"));

// A planned wish, or one asking, waits for a person.
export const waitingWishes = (groups: readonly SortGroup[]): number =>
  groups.filter(
    (one) => one.plan?.kind === "wish" && one.plan.state !== "dropped",
  ).length;

// A person had a hand in it: on the ticket, or by writing an issue it came
// from.
const byPeople = (group: SortGroup, issues: boolean): boolean =>
  issues ||
  Boolean(group.held) ||
  touched(group) ||
  Boolean(group.ticket?.borrowed);

// Planned as a bug's fix from these very words, with no question asked.
const planStands = (group: SortGroup): boolean => {
  const { plan } = group;
  return (
    plan?.state === "planned" &&
    plan.kind === "bug" &&
    plan.answers.length === 0 &&
    plan.of === wordsKey(group)
  );
};

// Whether a planned bug may go without a person: clear, seen, planned from
// these very words, and nobody had a hand in it.
export const mayGo = (group: SortGroup, issues: boolean): boolean =>
  isReady(group) &&
  group.tryOut?.state === "seen" &&
  group.signals.length > 0 &&
  !byPeople(group, issues) &&
  planStands(group);
