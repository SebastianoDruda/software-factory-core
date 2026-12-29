// How an exploration starts from the Planning page: made with the first
// words or pictures, or for a voice call, never before somebody said
// something. One nobody said or added anything to is empty: it is shown in
// no list, and is removed when its call ends or the factory next starts.

import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import {
  type Exploration,
  type KobbleStore,
  logEvent,
  titleOf,
  UNNAMED,
  whereOf,
} from "@software-factory/core";

import { Refused } from "../../refused.ts";
import { savedChatPictures } from "./chat-pictures.ts";

// The name an earlier version gave an exploration before anybody said a word.
const OLD_UNNAMED = "New idea";

function made(
  store: KobbleStore,
  title: string,
  idea: string,
  now: Date,
): Exploration {
  return store.put("explorations", {
    id: store.nextId("explorations"),
    title,
    status: "exploring",
    personas: [],
    signals: [],
    heard: [],
    idea,
    created: now.toISOString(),
    work: null,
  });
}

// The exploration a voice call talks in.
export function explorationForTalk(
  store: KobbleStore,
  now: Date = new Date(),
): Exploration {
  return made(store, UNNAMED, "", now);
}

// The exploration of the first words or pictures sent: its words are its
// name until Doodle names it. When its pictures cannot be kept, nothing of
// it stays.
export function begunExploration(
  store: KobbleStore,
  body: unknown,
  words: string,
  now: Date = new Date(),
): { exploration: Exploration; pictures: string[] } {
  const said = words.trim();
  const given = (body as { pictures?: unknown } | null)?.pictures;
  if (!said && !(Array.isArray(given) && given.length > 0))
    throw new Refused("Say something first.");
  const title = titleOf(said.replace(/\s+/g, " ")) || UNNAMED;
  const exploration = made(store, title, said, now);
  try {
    const pictures = savedChatPictures(store, exploration.id, body);
    return { exploration, pictures };
  } catch (error) {
    store.remove("explorations", exploration.id);
    throw error;
  }
}

// Whether nobody said or added anything: no message, picture, idea, signal
// or card. `said` counts the messages of the talk as it is now, which are
// written down only once a turn is over.
export function isEmptyExploration(
  store: KobbleStore,
  one: Exploration,
  said = 0,
): boolean {
  if (![UNNAMED, OLD_UNNAMED].includes(one.title)) return false;
  if (!["exploring", "waiting"].includes(one.status)) return false;
  const linked = [one.issue, one.foundCard, one.work, one.question];
  if (one.idea || linked.some(Boolean)) return false;
  const lists = [one.personas, one.signals, one.heard, one.partCards ?? []];
  if (said > 0 || lists.some((list) => list.length > 0)) return false;
  return nothingKept(store, one.id);
}

// The exploration's folder holds nothing anybody put there.
function nothingKept(store: KobbleStore, id: string): boolean {
  const folder = join(store.root, "explorations", id);
  if (!existsSync(folder)) return true;
  return readdirSync(folder).every((name) => {
    if (name === "exploration.json") return true;
    if (name === "conversation.md")
      return store.conversation(id).messages.length === 0;
    if (name === "board.json") {
      const { things, links } = store.board(id);
      return links.length === 0 && things.every((one) => one.kind === "idea");
    }
    const path = join(folder, name);
    return statSync(path).isDirectory() && readdirSync(path).length === 0;
  });
}

// Removes one that is empty, with why in Kobble's log; false when it is not.
export function removeIfEmpty(
  store: KobbleStore,
  id: string,
  why: string,
  said = 0,
): boolean {
  const one = store.get("explorations", id);
  if (!one || !isEmptyExploration(store, one, said)) return false;
  store.remove("explorations", id);
  logEvent({
    what: "exploration.removed",
    why: `${id}: ${why}`,
    ...whereOf(store.root),
  });
  return true;
}

// The empty ones left from before; how many were removed.
export function removeEmptyOnes(store: KobbleStore): number {
  return store
    .all("explorations")
    .filter((one) =>
      removeIfEmpty(store, one.id, "nobody said or added anything in it"),
    ).length;
}
