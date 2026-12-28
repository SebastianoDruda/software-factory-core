// The frame of a widget on Home: the face of the kobold whose work it is
// (none when it is nobody's), its name, a note, and the arrow to its page.
// And what the widgets share: a row, and the line one shows with nothing.

import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { KoboldHead } from "@/components/kobold-face";
import { Card } from "@/components/ui/card";
import { type KoboldId, memberOf } from "@/lib/kobolds";
import { cn } from "@/lib/utils";

export const HOME_ROW =
  "flex min-h-12 w-full items-center gap-3 border-t border-border-soft px-4 py-2 text-left text-[13px] hover:bg-surface";

export function Face({
  who,
  size = 24,
  asleep = false,
}: Readonly<{ who: KoboldId; size?: number; asleep?: boolean }>) {
  const one = memberOf(who);
  return (
    <span className="flex-none">
      <KoboldHead size={size} hat={one.hat} color={one.color} asleep={asleep} />
    </span>
  );
}

export function HomeBox({
  who,
  title,
  note,
  to,
  className,
  children,
}: Readonly<{
  who?: KoboldId;
  title: string;
  note?: ReactNode;
  to?: string;
  className?: string;
  children: ReactNode;
}>) {
  const t = useTranslation().t;
  return (
    <Card className={cn("min-w-0 gap-0 overflow-hidden py-0", className)}>
      <div className="flex h-12 flex-none items-center gap-2 px-4">
        {who && <Face who={who} />}
        <h2 className="truncate text-[15px] font-semibold">{title}</h2>
        {note}
        {to && (
          <Link
            to={to}
            aria-label={t("home.widget.all", { name: title })}
            className="ml-auto grid size-7 flex-none place-items-center rounded-lg text-muted-foreground hover:bg-ground hover:text-foreground"
          >
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        )}
      </div>
      {children}
    </Card>
  );
}

export function HomeEmpty({
  words,
  children,
}: Readonly<{ words: string; children?: ReactNode }>) {
  return (
    <div className="flex min-h-20 flex-1 flex-wrap items-center gap-3 border-t border-border-soft px-4 py-3 text-[13px] text-muted-foreground">
      {words}
      {children && <span className="ml-auto">{children}</span>}
    </div>
  );
}
