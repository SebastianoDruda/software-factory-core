// What Kobble itself says about the shared memory, under Doodle's words: a
// small grey note, only for information. A line Doodle wrote reads
// "Remembered: …"; pressed, it shows the whole line with its why and Forget
// it. A folder or a file that stays on this computer is said the same way.
// What was carried over or changed on two computers is in Doodle's panel
// (memory-panel.tsx), not here. With what they'll get, the lines stand
// together as What I'll remember, each to take out.

import { NotebookPen } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { messageOf, post } from "@/api/client";
import type { ExplorationPage } from "@/api/client";
import { cn } from "@/lib/utils";

import { memoryWords, readableLine } from "./memory-words";
import type { Remembered } from "./remembered.ts";

type Note = NonNullable<
  ExplorationPage["talk"]["messages"][number]["memory"]
>[number];

export function MemoryLines({
  exploration,
  notes,
}: Readonly<{ exploration: string; notes: Note[] }>) {
  const { t } = useTranslation();
  return (
    <ul aria-label={t("explore.memory.title")} className="grid gap-1.5">
      {notes.map((note, at) => (
        <li key={at} className="min-w-0">
          <MemoryLine exploration={exploration} note={note} />
        </li>
      ))}
    </ul>
  );
}

export function WillRemember({
  exploration,
  notes,
}: Readonly<{ exploration: string; notes: Remembered[] }>) {
  const { t } = useTranslation();
  if (notes.length === 0) return null;
  return (
    <div className="grid basis-full gap-1 pt-1.5">
      <p className="text-xs font-medium text-muted-foreground">
        {t("explore.memory.will")}
      </p>
      <ul aria-label={t("explore.memory.will")} className="grid gap-1">
        {notes.map((note) => (
          <li
            key={`${note.path} ${note.line}`}
            className="flex items-start justify-between gap-3 text-[13px]"
          >
            <span className="min-w-0 break-words">
              {readableLine(note.line)}
            </span>
            <Forget exploration={exploration} note={note} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Forget({
  exploration,
  note,
}: Readonly<{ exploration: string; note: Remembered }>) {
  const { t } = useTranslation();
  const [problem, setProblem] = useState<string | null>(null);
  return (
    <span className="flex-none text-xs">
      <button
        type="button"
        className="font-medium text-foreground underline underline-offset-2"
        onClick={() => {
          post("/api/kobble/explorations/forget", {
            id: exploration,
            path: note.path,
            line: note.line,
          }).catch((error: unknown) => {
            setProblem(messageOf(error));
          });
        }}
      >
        {t("explore.memory.forget")}
      </button>
      {problem && (
        <span role="alert" className="block text-destructive">
          {problem}
        </span>
      )}
    </span>
  );
}

const NOTE =
  "w-fit max-w-full rounded-md bg-ground px-2 py-1 text-xs text-muted-foreground";

function MemoryLine({
  exploration,
  note,
}: Readonly<{ exploration: string; note: Note }>) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  if (note.kind === "remembered" && note.forgotten)
    return <p className={NOTE}>{t("explore.memory.forgotten")}</p>;
  const words = memoryWords(note, t);
  return (
    <div className={NOTE}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
        }}
        className="flex max-w-full items-center gap-1.5 text-left hover:text-foreground"
      >
        <NotebookPen aria-hidden className="size-3.5 flex-none" />
        <span className={cn("min-w-0", !open && "truncate")}>
          {open && note.kind === "remembered" ? readableLine(note.line) : words}
        </span>
      </button>
      {open && note.kind === "remembered" && (
        <div className="mt-0.5 ml-5">
          <Forget exploration={exploration} note={note} />
        </div>
      )}
    </div>
  );
}
