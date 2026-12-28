// What will be remembered of a talk, shown with what they'll get: each line
// Doodle wrote and nobody took out, once, the newest words where a line was
// made better.

import type { ExplorationPage } from "../../api/client.ts";

type Message = ExplorationPage["talk"]["messages"][number];
type Note = NonNullable<Message["memory"]>[number];
export type Remembered = Extract<Note, { kind: "remembered" }>;

const keyOf = (path: string, line: string) => `${path}\n${line}`;

export function rememberedIn(messages: Message[]): Remembered[] {
  const kept = new Map<string, Remembered>();
  for (const note of messages.flatMap((one) => one.memory ?? [])) {
    if (note.kind !== "remembered") continue;
    for (const was of note.was?.split("\n") ?? [])
      kept.delete(keyOf(note.path, was));
    if (note.forgotten) kept.delete(keyOf(note.path, note.line));
    else kept.set(keyOf(note.path, note.line), note);
  }
  return [...kept.values()];
}
