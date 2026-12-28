// One row of Needs you: who asks, what about, a few words, and the button
// that says what to do. The whole row is the button.

import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";

import { Face, HOME_ROW } from "@/components/home/box";
import { Markdown } from "@/components/markdown";
import type { KoboldId } from "@/lib/kobolds";
import { cn } from "@/lib/utils";

const ROW = cn(HOME_ROW, "group min-h-[58px]");

export function NeedsRow({
  who,
  asleep,
  whole,
  title,
  about,
  action,
  to,
  onPress,
}: Readonly<{
  who: KoboldId;
  asleep?: boolean;
  // `about` says why a press failed: shown in full, never cut off.
  whole?: boolean;
  title: string;
  about: string;
  action: ReactNode;
  to?: string;
  // Neither `to` nor `onPress`: the row has nothing to press (a hand-off
  // under way).
  onPress?: () => void;
}>) {
  const inside = (
    <>
      <Face who={who} size={32} asleep={asleep} />
      <span className="min-w-0 flex-1">
        <span
          title={title}
          className="line-clamp-2 text-[13px] leading-[1.35] font-medium break-words"
        >
          {title}
        </span>
        <span
          className={cn(
            "text-xs break-words text-muted-foreground",
            whole ? "block" : "line-clamp-2",
          )}
        >
          <Markdown text={about} inline />
        </span>
      </span>
      <span className="inline-flex h-7 flex-none items-center gap-0.5 rounded-lg border border-border bg-card pr-1.5 pl-2.5 text-xs font-medium group-hover:border-foreground/30">
        {action}
        <ChevronRight aria-hidden className="size-3.5" />
      </span>
    </>
  );
  if (to)
    return (
      <Link to={to} className={ROW}>
        {inside}
      </Link>
    );
  return (
    <button type="button" className={ROW} disabled={!onPress} onClick={onPress}>
      {inside}
    </button>
  );
}
