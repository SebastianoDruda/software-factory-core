// Planning: the box where an idea starts (idea-box.tsx), the ideas being
// explored (a small card each, with one picture and its title), and one quiet
// line for what was handed off or dropped, which opens. A page that never had
// anything shows the empty page instead (nothing-yet.tsx).

import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import type { ExplorationRow, ExplorationsView } from "@/api/client";
import { useExplorations } from "@/api/use-explorations";
import { PageHead } from "@/components/layout/page-head";
import { ProblemBox } from "@/components/layout/problem-box";
import { CARD, Chevron, ROW } from "@/components/page-bits";
import { titleShown } from "@/lib/exploration-title";
import { cn } from "@/lib/utils";

import { IdeaBox } from "./idea-box";
import { IdeaCard } from "./idea-card";
import { NothingYet } from "./nothing-yet";
import { explorationPath } from "./paths";

export function ExplorationsPage() {
  const t = useTranslation().t;
  const { data, problem } = useExplorations();
  return (
    <>
      <PageHead title={t("shell.pages.explore")} />
      <IdeaBox />
      {problem && (
        <ProblemBox title={t("explore.cannotReadAll")} text={problem} />
      )}
      {data && <Lists view={data} read={!problem} />}
    </>
  );
}

// With nothing open, the empty page only when nothing was ever explored (and
// the list could be read); otherwise the quiet line of what is done says it.
function Lists({
  view,
  read,
}: Readonly<{ view: ExplorationsView; read: boolean }>) {
  const t = useTranslation().t;
  return (
    <>
      {view.exploring.length === 0 ? (
        read && view.done.length === 0 && <NothingYet />
      ) : (
        <>
          <h2 className="mt-3 flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
            {t("explore.beingExplored")}
            <span className="text-[12.5px] font-normal text-muted-foreground">
              {view.exploring.length}
            </span>
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {view.exploring.map((row) => (
              <IdeaCard key={row.id} row={row} />
            ))}
          </div>
        </>
      )}
      {view.done.length > 0 && <Done rows={view.done} />}
    </>
  );
}

function Done({ rows }: Readonly<{ rows: ExplorationRow[] }>) {
  const t = useTranslation().t;
  const [open, setOpen] = useState(false);
  const handed = rows.filter((row) => row.status === "handed-off").length;
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(!open);
        }}
        className="mt-1.5 inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-muted-foreground"
      >
        {t("explore.doneLine", { handed, dropped: rows.length - handed })}
        {open ? (
          <ChevronUp aria-hidden className="size-4" />
        ) : (
          <ChevronDown aria-hidden className="size-4" />
        )}
      </button>
      {open && rows.length > 0 && (
        <div className={CARD}>
          {rows.map((row) => (
            <Link
              key={row.id}
              to={explorationPath(row.id)}
              className={cn(ROW, "hover:bg-surface")}
            >
              <span className="flex-1">{titleShown(row.title, t)}</span>
              <span className="text-[12.5px] text-muted-foreground">
                {row.work ? `#${String(row.work)}` : t("explore.dropped")}
              </span>
              <Chevron />
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
