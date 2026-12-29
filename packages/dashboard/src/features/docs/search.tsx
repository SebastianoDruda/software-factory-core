// Find any page of the docs: a button at the top of the files, or Ctrl K.

import { FileText, Search } from "lucide-react";
import { type KeyboardEvent, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { addressOf, partsWithPages, search } from "@/lib/docs";
import { shortTitle } from "@/lib/docs-tree";
import { cn } from "@/lib/utils";

import { useDocsContext } from "./docs-context";

const OPEN = "kobble:search-docs";

// The button only asks; the window is on the page once.
export function SearchButton({ className }: Readonly<{ className?: string }>) {
  const t = useTranslation().t;
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => window.dispatchEvent(new Event(OPEN))}
      className={cn(
        "flex h-8 w-full items-center gap-2 rounded-lg bg-card px-3 text-[13px] text-muted-foreground shadow-[0_0_0_1px_var(--border)] hover:text-foreground",
        className,
      )}
    >
      <Search aria-hidden className="size-4 flex-none" />
      {t("docs.search")}
      <kbd
        aria-hidden
        className="ml-auto flex-none rounded border border-border bg-surface-2 px-1.5 font-sans text-[11px] whitespace-nowrap max-lg:hidden"
      >
        {t("docs.shortcut")}
      </kbd>
    </button>
  );
}

type Found = { to: string; title: string; about: string; part: string };

// With nothing asked yet, the parts; then the pages that fit.
function useFound(asked: string): Found[] {
  const t = useTranslation().t;
  const { pages } = useDocsContext();
  if (asked.trim().length < 2)
    return partsWithPages(pages).map((part) => ({
      to: `/docs/${part}`,
      title: t(`docs.parts.${part}`),
      about: "",
      part: "",
    }));
  return search(pages, asked).map((page) => ({
    to: addressOf(page.path, pages),
    title: shortTitle(page),
    about: page.about,
    part: t(`docs.parts.${page.part}`),
  }));
}

function useOpenKeys(open: () => void) {
  useEffect(() => {
    const key = (event: globalThis.KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k") return;
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      open();
    };
    window.addEventListener("keydown", key);
    window.addEventListener(OPEN, open);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener(OPEN, open);
    };
  }, [open]);
}

function Result({
  found,
  id,
  chosen,
  onPoint,
  onPick,
}: Readonly<{
  found: Found;
  id: string;
  chosen: boolean;
  onPoint: () => void;
  onPick: () => void;
}>) {
  return (
    <li
      id={id}
      role="option"
      aria-selected={chosen}
      ref={(row) => {
        if (chosen) row?.scrollIntoView({ block: "nearest" });
      }}
      onMouseMove={onPoint}
      onClick={onPick}
      className={cn(
        "flex cursor-pointer items-start gap-2.5 rounded-lg px-3 py-2 text-sm",
        chosen && "bg-surface-2",
      )}
    >
      <FileText
        aria-hidden
        className="mt-0.5 size-4 flex-none text-muted-foreground"
      />
      <span className="grid min-w-0 flex-1">
        <span className="font-medium">{found.title}</span>
        {found.about && (
          <span className="truncate text-[13px] text-muted-foreground">
            {found.about}
          </span>
        )}
      </span>
      <span className="flex-none text-xs leading-5 text-muted-foreground">
        {found.part}
      </span>
    </li>
  );
}

function Finder({ onPick }: Readonly<{ onPick: (to: string) => void }>) {
  const t = useTranslation().t;
  const [asked, setAsked] = useState("");
  const [at, setAt] = useState(0);
  const found = useFound(asked);
  const keys = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setAt((at + step + found.length) % Math.max(found.length, 1));
    }
    const picked = found[at];
    if (event.key === "Enter" && picked) onPick(picked.to);
  };
  return (
    <>
      <div className="flex items-center gap-2.5 border-b border-border px-4">
        <Search
          aria-hidden
          className="size-4 flex-none text-muted-foreground"
        />
        <input
          autoFocus
          role="combobox"
          aria-expanded
          aria-controls="docs-found"
          aria-activedescendant={found[at] ? `found-${String(at)}` : undefined}
          aria-label={t("docs.search")}
          placeholder={t("docs.search")}
          value={asked}
          onChange={(event) => {
            setAsked(event.target.value);
            setAt(0);
          }}
          onKeyDown={keys}
          className="h-12 w-full bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
        />
      </div>
      <ul
        id="docs-found"
        role="listbox"
        aria-label={t("docs.results")}
        className="grid max-h-[55dvh] grid-cols-1 gap-0.5 overflow-y-auto p-2"
      >
        {found.map((one, index) => (
          <Result
            key={one.to}
            found={one}
            id={`found-${String(index)}`}
            chosen={index === at}
            onPoint={() => {
              setAt(index);
            }}
            onPick={() => {
              onPick(one.to);
            }}
          />
        ))}
      </ul>
      <p
        role="status"
        className={cn(
          "px-4 pb-4 text-sm text-muted-foreground",
          found.length > 0 && "sr-only",
        )}
      >
        {found.length > 0
          ? t("docs.found", { count: found.length })
          : t("docs.nothing")}
      </p>
    </>
  );
}

export function SearchDocs() {
  const t = useTranslation().t;
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [show] = useState(() => () => {
    setOpen(true);
  });
  useOpenKeys(show);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="top-[14%] translate-y-0 grid-cols-1 gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        <DialogTitle className="sr-only">{t("docs.search")}</DialogTitle>
        <Finder
          onPick={(to) => {
            setOpen(false);
            void navigate(to);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
