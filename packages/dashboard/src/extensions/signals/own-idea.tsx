// "Your own idea…" on every ticket, whatever Doodle prepared: typed, it is sent
// to Bolt as it is, or explored with Doodle first.

import { PenLine } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { SortGroup } from "@/api/schemas/signals";

import { BuildButton, ExploreButton } from "./plan-buttons";
import type { ThingActing } from "./use-thing-act";

export function OwnIdea({
  group,
  acting,
}: Readonly<{ group: SortGroup; acting: ThingActing }>) {
  const t = useTranslation().t;
  const [words, setWords] = useState(group.picked?.own ?? "");
  const own = words.trim();
  const picked = { own };
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
      }}
      className="mt-2.5 flex flex-wrap items-center gap-2 rounded-[13px] border border-[#ead9b6] bg-panel py-1.5 pr-1.5 pl-3.5 focus-within:border-[#d9962a]"
    >
      <PenLine aria-hidden className="size-4 flex-none text-muted-foreground" />
      <input
        value={words}
        onChange={(event) => {
          setWords(event.target.value);
        }}
        aria-label={t("signals.plan.ownIdea")}
        placeholder={t("signals.plan.ownIdeaHere")}
        className="min-h-8 min-w-0 flex-1 basis-40 bg-transparent text-[14px] outline-none"
      />
      {own && (
        <>
          <BuildButton group={group} acting={acting} picked={picked} />
          <ExploreButton acting={acting} picked={picked} />
        </>
      )}
    </form>
  );
}
