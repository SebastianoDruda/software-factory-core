// What the shared memory adds to one turn of Doodle's (memory/agents.ts),
// and, once it is answered, what Kobble says about it: put under Doodle's
// answer (a message of its own when it said nothing), where the page words
// it for the person. That is what was waiting for the team and each line
// Doodle wrote, which they can take back.

import type { KobbleStore, MemoryNote } from "@software-factory/core";

import type { Talk } from "../../coach/talk.ts";
import { addedLines, takeBack } from "../../memory/added.ts";
import { waitingNotes } from "../../memory/agents.ts";
import { hasMemory, isMemory, readMemory } from "../../memory/files.ts";
import { Refused } from "../../refused.ts";
import { doodleFiles } from "./doodle-files.ts";

// Said with every message: a guide read at the start of a talk was not
// enough by itself. The words are Doodle's own (docs/remember.md, its part
// for every message); a team's own page already goes along whole
// (ownPagesNow).
function reminder(project: string, factory: string): string[] {
  if (!hasMemory(project)) return [];
  const page = doodleFiles(factory).find(
    (one) => one.name === "docs/remember.md",
  );
  const [, part] = page?.own === false ? page.text.split(EVERY_MESSAGE) : [];
  return part
    ? ["", `(The shared memory, at every message:\n${part.trim()})`]
    : [];
}

const EVERY_MESSAGE = "## At every message";

// Taken before the turn begins.
export function memoryInTurn(project: string, factory: string, talk: Talk) {
  const notes = waitingNotes(project);
  const { shown } = notes;
  const words = [...notes.words, ...reminder(project, factory)];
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
  const also = isMemory(found.path)
    ? ""
    : `; take out of ${found.path} the examples you added for it, and put back a sentence you changed for it`;
  return `pressed Forget it on what you remembered (“${found.line}”): it is taken out, so do not write it again${also}`;
}
