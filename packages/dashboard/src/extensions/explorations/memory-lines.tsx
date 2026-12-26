// What Kobble itself says about the shared memory, under Doodle's words and
// set apart from them: two computers that changed the same place, a folder
// or a file that stays on this computer, what was carried over.

import { NotebookPen } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { ExplorationPage } from "@/api/client";

type Note = NonNullable<
  ExplorationPage["talk"]["messages"][number]["memory"]
>[number];

export function MemoryLines({ notes }: Readonly<{ notes: Note[] }>) {
  const { t } = useTranslation();
  const words = (note: Note) => {
    if (note.kind !== "screened") return t(`explore.memory.${note.kind}`, note);
    const what = t(`explore.memory.holds.${note.holds}`);
    return t("explore.memory.screened", { path: note.path, what });
  };
  return (
    <ul aria-label={t("explore.memory.title")} className="grid gap-1.5">
      {notes.map((note, at) => (
        <li
          key={at}
          className="flex gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-[13px] text-foreground-2"
        >
          <NotebookPen aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          <span className="min-w-0 break-words">
            <span className="block font-semibold">
              {t("explore.memory.title")}
            </span>
            {words(note)}
          </span>
        </li>
      ))}
    </ul>
  );
}
