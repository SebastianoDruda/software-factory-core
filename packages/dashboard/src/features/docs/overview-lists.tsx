// Lessons and Guides as cards, by folder; Decisions as a list with each
// number and date, newest first.

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import type { DocPart, DocRow } from "@/api/schemas/docs";
import { CARD, ROW } from "@/components/page-bits";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/i18n/use-t";
import { addressOf, decisionNumber } from "@/lib/docs";
import { type DocFolder, ordered, shortTitle, treeOf } from "@/lib/docs-tree";
import { cn } from "@/lib/utils";

import { CARDS, Group, SmallCard } from "./cards";
import { useDocsContext } from "./docs-context";

export type OverviewProps = Readonly<{ part: DocPart; markdown: string }>;

function FolderCards({ folder }: Readonly<{ folder: DocFolder }>) {
  const { pages } = useDocsContext();
  const inside = new Set(ordered({ ...folder, index: null }));
  const shown = pages.filter((page) => inside.has(page.path));
  const byPlace = [...inside].flatMap((path) =>
    shown.filter((page) => page.path === path && !/index$/.test(path)),
  );
  return (
    <div className={CARDS}>
      {byPlace.map((page) => (
        <SmallCard
          key={page.path}
          to={addressOf(page.path, pages)}
          title={shortTitle(page)}
          about={
            page.part === "lessons" ? (page.lead ?? page.about) : page.about
          }
        />
      ))}
    </div>
  );
}

export function Cards({ part }: OverviewProps) {
  const { pages } = useDocsContext();
  const root = treeOf(part, pages);
  const own = { ...root, folders: [] };
  return (
    <div className="grid gap-8">
      {root.files.length > 0 && <FolderCards folder={own} />}
      {root.folders.map((folder) => (
        <Group key={folder.path} title={folder.title}>
          <FolderCards folder={folder} />
        </Group>
      ))}
    </div>
  );
}

const newestFirst = (a: DocRow, b: DocRow) =>
  (b.date ?? "").localeCompare(a.date ?? "") ||
  decisionNumber(b.path) - decisionNumber(a.path);

const FIRST = 20;

export function Decisions() {
  const t = useTranslation().t;
  const locale = useLocale();
  const { pages } = useDocsContext();
  const [all, setAll] = useState(false);
  const list = pages
    .filter((page) => page.part === "decisions" && decisionNumber(page.path))
    .sort(newestFirst);
  const day = (date: string) =>
    new Date(date).toLocaleDateString(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  return (
    <div className="grid gap-3">
      <div className={CARD}>
        {list.slice(0, all ? list.length : FIRST).map((page) => {
          const old = page.status?.startsWith("superseded") === true;
          return (
            <Link
              key={page.path}
              to={addressOf(page.path, pages)}
              className={cn(
                ROW,
                "text-[13px] hover:bg-surface max-sm:flex-wrap max-sm:gap-y-0.5",
              )}
            >
              <span className="w-10 flex-none text-muted-foreground tabular-nums">
                {decisionNumber(page.path)}
              </span>
              <span
                className={cn(
                  "min-w-0 flex-1 font-medium break-words max-sm:order-last max-sm:basis-full",
                  old && "text-muted-foreground",
                )}
              >
                {page.title}
              </span>
              {old && (
                <span className="flex-none rounded-full bg-surface-2 px-2 py-0.5 text-[11.5px] text-muted-foreground">
                  {t("docs.replaced")}
                </span>
              )}
              <span className="w-24 flex-none text-xs text-muted-foreground sm:text-right">
                {page.date && day(page.date)}
              </span>
            </Link>
          );
        })}
      </div>
      {!all && list.length > FIRST && (
        <Button
          variant="ring"
          className="justify-self-start"
          onClick={() => {
            setAll(true);
          }}
        >
          <ChevronDown aria-hidden />
          {t("docs.showAll", { count: list.length })}
        </Button>
      )}
    </div>
  );
}
