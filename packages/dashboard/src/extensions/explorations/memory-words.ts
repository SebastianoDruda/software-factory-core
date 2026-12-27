// A note about the shared memory in the words of the language shown.

import type { TFunction } from "i18next";

import type { ExplorationPage } from "@/api/client";

export type Note = NonNullable<
  ExplorationPage["talk"]["messages"][number]["memory"]
>[number];

// A line of a memory file as words: without its list mark and bold marks.
export function readableLine(line: string): string {
  return line.replace(/^([-*+]|\d+\.)\s+/, "").replaceAll("**", "");
}

export function memoryWords(note: Note, t: TFunction): string {
  switch (note.kind) {
    case "remembered":
      return t("explore.memory.remembered", { line: readableLine(note.line) });
    case "screened":
      return t("explore.memory.screened", {
        path: note.path,
        what: t(`explore.memory.holds.${note.holds}`),
      });
    default:
      return t(`explore.memory.${note.kind}`, note);
  }
}
