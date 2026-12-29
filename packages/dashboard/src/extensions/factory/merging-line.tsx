// A card being merged (or brought up to date: Resolve): where it is, in one
// line, and Stop until the merge itself. It stays in its column meanwhile.

import { Clock, LoaderCircle, Square } from "lucide-react";
import type { TFunction } from "i18next";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { messageOf, post } from "@/api/client";
import type { FactoryCard } from "@/api/schemas/factory";
import { cn } from "@/lib/utils";

import { mergingWords } from "./merging-words";

export function MergingLine({
  number,
  merging,
}: Readonly<{
  number: number;
  merging: NonNullable<FactoryCard["merging"]>;
}>) {
  const t: TFunction = useTranslation().t;
  const [problem, setProblem] = useState<string | null>(null);
  const [stopping, setStopping] = useState(false);
  const waiting = merging.phase === "waiting";
  const stop = () => {
    setStopping(true);
    setProblem(null);
    post("/api/kobble/factory/merge/stop", { number }).then(
      () => {
        post("/api/work/refresh").catch(() => undefined);
      },
      (error: unknown) => {
        setStopping(false);
        setProblem(messageOf(error));
      },
    );
  };
  const Icon = waiting ? Clock : LoaderCircle;
  // Paused for a download or an older Kobble: calm grey, as every pause.
  const paused = merging.download === true || merging.behind === true;
  return (
    <span
      className={cn(
        "flex w-full flex-col gap-1.5 rounded-md px-2 py-1.5 text-xs leading-snug",
        paused ? "bg-ground text-muted-foreground" : "bg-blue/10 text-blue",
      )}
      onClick={(event) => {
        event.stopPropagation();
      }}
      onKeyDown={(event) => {
        event.stopPropagation();
      }}
    >
      <span className="flex flex-wrap items-center justify-end gap-1.5 font-medium">
        <span className="mr-auto flex max-w-full items-center gap-1.5">
          <Icon
            aria-hidden
            strokeWidth={2}
            className={cn(
              "size-3 flex-none",
              !waiting && "motion-safe:animate-spin",
            )}
          />
          <span role="status" className="min-w-0 break-words">
            {mergingWords(merging, t)}
          </span>
        </span>
        {merging.phase !== "merging" && (
          <button
            type="button"
            disabled={stopping}
            onClick={stop}
            className={cn(
              "inline-flex h-[22px] flex-none items-center gap-1 rounded-md border bg-card px-2 font-medium disabled:opacity-60",
              paused
                ? "border-border hover:bg-ground"
                : "border-blue/30 text-blue hover:bg-blue/10",
            )}
          >
            <Square aria-hidden strokeWidth={2} className="size-3" />
            {t("factory.merging.stop")}
          </button>
        )}
      </span>
      {problem && <span className="text-muted-foreground">{problem}</span>}
    </span>
  );
}
