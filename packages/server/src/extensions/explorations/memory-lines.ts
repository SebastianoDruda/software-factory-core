// What the shared memory adds to one turn of Doodle's (memory/agents.ts),
// and, once it is answered, what Kobble says about it: put under Doodle's
// answer (a message of its own when it said nothing), where the page words
// it for the person. That is what was waiting for the team and each line
// Doodle wrote, which they can take back.

import type { KobbleStore, MemoryNote } from "@software-factory/core";

import type { Talk } from "../../coach/talk.ts";
import { addedLines, takeBack } from "../../memory/added.ts";
import { memoryTurn } from "../../memory/agents.ts";
import { hasMemory, readMemory } from "../../memory/files.ts";
import { Refused } from "../../refused.ts";

// Taken before the turn begins.
export function memoryInTurn(project: string, talk: Talk) {
  const { words, shown } = memoryTurn(project);
  const from = talk.messages.length;
  const before = hasMemory(project) ? readMemory(project) : null;
  const say = (): void => {
    const written: MemoryNote[] = before
      ? addedLines(before, readMemory(project)).map((one) => ({
          kind: "remembered",
          ...one,
        }))
      : [];
    const memory = [...shown(), ...written];
    if (memory.length === 0) return;
    const at = talk.messages.findLastIndex(
      (one, index) => index >= from && one.from === "coach",
    );
    if (at < 0) talk.post({ from: "coach", text: "", memory });
    else
      talk.rewrite(
        (one) => one === talk.messages[at],
        (one) => ({ ...one, memory }),
      );
  };
  return { words, say };
}

// The team pressed Forget it on a remembered line of this chat; what Doodle
// is told of it.
export function forget(
  on: { project: string; store: () => KobbleStore },
  talk: Talk,
  asked: { path: string; line: string },
): string {
  const isIt = (note: MemoryNote) =>
    note.kind === "remembered" &&
    note.path === asked.path &&
    note.line === asked.line;
  const found = talk.messages.flatMap((one) => one.memory ?? []).find(isIt);
  if (found?.kind !== "remembered")
    throw new Refused("That line is not one remembered in this chat.");
  takeBack(on.project, found);
  talk.rewrite(
    (message) => message.memory?.some(isIt) === true,
    (message) => ({
      ...message,
      memory: message.memory?.map((note) =>
        isIt(note) ? { ...note, forgotten: true } : note,
      ),
    }),
  );
  return `pressed Forget it on what you remembered (“${found.line}”): it is taken out, so do not write it again`;
}
