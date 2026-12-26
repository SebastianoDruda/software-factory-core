// Docs in the sidebar: one row that opens into its parts, and stays open
// while one of them is read. Only the parts the project has pages for.

import {
  Blocks,
  BookOpen,
  Compass,
  LayoutGrid,
  ListChecks,
  Palette,
  TriangleAlert,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router";

import type { DocPart } from "@/api/schemas/docs";
import { useDocs } from "@/api/use-docs";
import { partOfAddress, partsWithPages } from "@/lib/docs";
import { cn } from "@/lib/utils";

import { SidebarLink } from "./sidebar-links";

const ICONS = {
  design: Palette,
  features: LayoutGrid,
  built: Blocks,
  guides: Compass,
  decisions: ListChecks,
  lessons: TriangleAlert,
} as const;

export function DocsMenu({
  current,
  onGo,
}: Readonly<{ current: boolean; onGo?: () => void }>) {
  const t = useTranslation().t;
  return (
    <div className="grid gap-px">
      <SidebarLink
        to="/docs"
        label={t("shell.pages.docs")}
        color="var(--docs)"
        icon={<BookOpen aria-hidden />}
        current={false}
        keepsColor
        onGo={onGo}
      />
      {current && <Parts onGo={onGo} />}
    </div>
  );
}

function Parts({ onGo }: Readonly<{ onGo?: () => void }>) {
  const t = useTranslation().t;
  const { data } = useDocs();
  const open = /^\/docs\/?(.*)$/.exec(useLocation().pathname)?.[1] || null;
  const pages = data?.pages ?? [];
  const part: DocPart | null = partOfAddress(
    open && decodeURIComponent(open),
    pages,
  );
  return (
    <ul
      aria-label={t("shell.pages.docs")}
      className="ml-[21px] grid gap-px border-l border-sidebar-border pl-2.5"
    >
      {partsWithPages(pages).map((id) => {
        const Icon = ICONS[id];
        return (
          <li key={id}>
            <Link
              to={`/docs/${id}`}
              onClick={onGo}
              aria-current={part === id ? "page" : undefined}
              className={cn(
                "flex h-7 items-center gap-2 rounded-md px-2 text-[13px] text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-strong",
                part === id &&
                  "bg-sidebar-active text-sidebar-active-foreground hover:bg-sidebar-active hover:text-sidebar-active-foreground",
              )}
            >
              <Icon aria-hidden className="size-3.5" />
              {t(`docs.parts.${id}`)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
