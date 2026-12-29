// One idea being explored: its picture on the board's dotted ground, its
// title and one quiet line on what goes on. The whole card opens it.

import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import type { ExplorationRow } from "@/api/client";
import { CARD } from "@/components/page-bits";
import { titleShown } from "@/lib/exploration-title";
import { cn } from "@/lib/utils";

import { whereItIs } from "./kinds";
import { explorationPath } from "./paths";
import { RowPicture } from "./row-picture";

export function IdeaCard({ row }: Readonly<{ row: ExplorationRow }>) {
  const t = useTranslation().t;
  return (
    <Link
      to={explorationPath(row.id)}
      className={cn(
        CARD,
        "flex min-w-0 flex-col overflow-hidden transition-[border-color] hover:border-foreground/30",
      )}
    >
      <span className="relative block h-36 border-b border-border-soft bg-ground bg-[radial-gradient(#dde1ea_1px,transparent_1px)] bg-size-[10px_10px]">
        <RowPicture row={row} />
      </span>
      <span className="grid gap-0.5 px-3.5 py-3">
        <span className="text-[14.5px] leading-snug font-semibold">
          {titleShown(row.title, t)}
        </span>
        <span className="truncate text-[12.5px] text-muted-foreground">
          {lineOf(row, t)}
        </span>
      </span>
    </Link>
  );
}

// What Doodle does now, or asks, else how far it is.
function lineOf(row: ExplorationRow, t: TFunction): string {
  if (row.making)
    return t("explore.row.making", { version: row.making.version });
  if (row.busy) return t("explore.row.busy");
  if (row.line) return t("home.exploring.question");
  if (row.handOff) return t("home.exploring.unfinished");
  if (row.planned) return t("home.exploring.ready");
  return whereItIs(row, t)?.text ?? t("home.exploring.open");
}
