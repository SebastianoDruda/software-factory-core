// The Planning page's box: send (the exploration is made and the first
// words said in one go), a voice call's start, and taking the call's
// exploration away again when nothing was said.

import type { KobbleStore } from "@software-factory/core";

import { field, text } from "../../asked.ts";
import type { Route } from "../../http.ts";
import {
  begunExploration,
  explorationForTalk,
  removeIfEmpty,
} from "./beginning.ts";
import type { ExplorationTalks } from "./talks.ts";

export function beginningRoutes(
  store: () => KobbleStore,
  talks: ExplorationTalks,
  button: (act: (body: unknown) => unknown) => Route,
): Record<string, Route> {
  // What was sent already, by the page's own mark of it: sent twice, it
  // makes one.
  const sent = new Map<string, string>();
  return {
    "POST /api/kobble/explorations/begin": button((body) => {
      const once = field(body, "once");
      const before = store().get("explorations", sent.get(once) ?? "");
      if (before) return { exploration: before };
      const words = text(body, "text");
      const { exploration, pictures } = begunExploration(store(), body, words);
      sent.set(once, exploration.id);
      void talks.say(exploration.id, words, [], undefined, pictures);
      return { exploration };
    }),
    "POST /api/kobble/explorations/talk": button(() => ({
      exploration: explorationForTalk(store()),
    })),
    "POST /api/kobble/explorations/leave": button((body) => {
      const id = field(body, "id");
      const removed = removeIfEmpty(
        store(),
        id,
        "the voice call ended without a word",
        talks.view(id).messages.length,
      );
      if (removed) talks.drop(id);
      return { removed };
    }),
  };
}
