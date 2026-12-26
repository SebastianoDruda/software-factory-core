// The left column of the Docs page: search, and the open part's tree. On a
// phone, a Files button opens the tree and a pick closes it.

import { FolderOpen, FolderTree } from "lucide-react";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import type { DocPart } from "@/api/schemas/docs";
import { Button } from "@/components/ui/button";
import { addressOf } from "@/lib/docs";
import { foldersAbove, treeOf } from "@/lib/docs-tree";
import { cn } from "@/lib/utils";

import { useDocsContext } from "./docs-context";
import { Rows } from "./file-tree";
import { SearchButton } from "./search";

// The folders of the page that is read open by themselves; none closes by
// itself.
function useFolds(current: string | null) {
  const [open, setOpen] = useState<ReadonlySet<string>>(
    () => new Set(foldersAbove(current)),
  );
  const [last, setLast] = useState(current);
  if (last !== current) {
    setLast(current);
    setOpen(new Set([...open, ...foldersAbove(current)]));
  }
  const toggle = (path: string, on = !open.has(path)) => {
    const next = new Set(open);
    if (on) next.add(path);
    else next.delete(path);
    setOpen(next);
  };
  return { open, toggle };
}

// The open page is brought into view only when it is out of it.
function useInView(current: string | null, shown: boolean) {
  const box = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const nav = box.current;
    const on = nav?.querySelector<HTMLElement>("[aria-current]");
    if (!nav || !on) return;
    const top =
      on.getBoundingClientRect().top - nav.getBoundingClientRect().top;
    if (top < 0 || top > nav.clientHeight - 30)
      nav.scrollTop += top - nav.clientHeight / 3;
  }, [current, shown]);
  return box;
}

export function Files({
  part,
  current,
}: Readonly<{ part: DocPart; current: string | null }>) {
  const t = useTranslation().t;
  const { pages } = useDocsContext();
  // A new page closes the phone's tree.
  const [shownFor, setShownFor] = useState<string | null | undefined>();
  const shown = shownFor === current;
  const setShown = (on: boolean) => {
    setShownFor(on ? current : undefined);
  };
  const { open, toggle } = useFolds(current);
  const box = useInView(current, shown);
  const root = useMemo(() => treeOf(part, pages), [part, pages]);
  const close = () => {
    setShown(false);
  };
  return (
    <>
      <div className="flex gap-2 lg:hidden">
        <SearchButton className="min-w-0 flex-1" />
        <Button
          variant="ring"
          aria-expanded={shown}
          className="h-9"
          onClick={() => {
            setShown(!shown);
          }}
        >
          <FolderTree aria-hidden />
          {t("docs.files")}
        </Button>
      </div>
      <div
        className={cn(
          "min-w-0 gap-3 lg:sticky lg:top-[34px] lg:grid lg:max-h-[calc(100dvh-3.5rem)] lg:grid-rows-[auto_minmax(0,1fr)]",
          !shown && "max-lg:hidden",
        )}
      >
        <div className="p-px max-lg:hidden">
          <SearchButton />
        </div>
        <nav
          ref={box}
          aria-label={t("docs.files")}
          className="min-h-0 min-w-0 overflow-y-auto pr-1 pb-2 pl-px [scrollbar-width:thin] max-lg:max-h-[60dvh] max-lg:rounded-xl max-lg:bg-surface max-lg:p-2 max-lg:shadow-card"
        >
          {root.index && (
            <Link
              to={addressOf(root.index, pages)}
              onClick={close}
              aria-current={current === root.index ? "page" : undefined}
              className={cn(
                "flex min-h-8 items-center gap-1.5 rounded-md px-2 text-[13px] font-semibold hover:bg-hover",
                current === root.index && "bg-card shadow-card",
              )}
            >
              <FolderOpen
                aria-hidden
                className="size-3.5 flex-none text-docs"
              />
              {t(`docs.parts.${part}`)}
            </Link>
          )}
          <Rows
            folder={root}
            depth={0}
            tree={{ part, current, open, toggle, onGo: close }}
          />
        </nav>
      </div>
    </>
  );
}
