// In Doodle's panel: what the shared memory has to say for information only,
// carried over from private notes or changed on two computers.

import { useTranslation } from "react-i18next";

import { memoryWords, type Note } from "./memory-words";

export function MemoryPanel({ notes }: Readonly<{ notes: Note[] }>) {
  const t = useTranslation().t;
  if (notes.length === 0) return null;
  return (
    <section>
      <h3 className="m-0 mb-1.5 text-[14px] font-semibold">
        {t("explore.memory.title")}
      </h3>
      <ul className="m-0 grid list-none gap-1.5 p-0 text-[13.5px] text-muted-foreground">
        {notes.map((note, at) => (
          <li key={at} className="break-words">
            {memoryWords(note, t)}
          </li>
        ))}
      </ul>
    </section>
  );
}
