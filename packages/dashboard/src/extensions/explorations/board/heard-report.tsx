// One report on What we heard: two lines, and More when there is more.

import { useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Markdown } from "@/components/markdown";
import { cn } from "@/lib/utils";

import { heardWords } from "./heard-words";

export function HeardReport({ text }: Readonly<{ text: string }>) {
  const t = useTranslation().t;
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);
  const shown = useRef<HTMLDivElement>(null);
  const words = heardWords(text);
  useLayoutEffect(() => {
    const box = shown.current;
    if (box && !open) setCut(box.scrollHeight > box.clientHeight + 1);
  }, [words, open]);
  return (
    <div className="grid min-w-0 flex-1 justify-items-start gap-1">
      <div
        ref={shown}
        className={cn(
          "w-full [overflow-wrap:anywhere]",
          !open && "line-clamp-2",
        )}
      >
        {open ? <Markdown text={words} /> : <Markdown text={words} inline />}
      </div>
      {(cut || open) && (
        <button
          type="button"
          aria-expanded={open}
          className="nodrag text-xs font-medium text-muted-foreground hover:text-foreground"
          onClick={() => {
            setOpen(!open);
          }}
        >
          {open ? t("explore.board.less") : t("explore.board.more")}
        </button>
      )}
    </div>
  );
}
