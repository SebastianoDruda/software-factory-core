// The small cards and headed groups the overviews are made of.

import type { ReactNode } from "react";
import { Link } from "react-router";

import { CARD } from "@/components/page-bits";
import { idOf } from "@/lib/docs";
import { cn } from "@/lib/utils";

export function Group({
  title,
  children,
}: Readonly<{ title: string; children: ReactNode }>) {
  return (
    <section className="grid min-w-0 gap-3">
      <h2
        id={idOf(title)}
        className="scroll-mt-20 text-lg font-semibold tracking-tight"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

export function SmallCard({
  to,
  title,
  about,
}: Readonly<{ to: string; title: string; about: string }>) {
  return (
    <Link
      to={to}
      className={cn(
        CARD,
        "grid min-w-0 content-start gap-0.5 px-4 py-3 text-[13px] break-words transition-shadow hover:shadow-lift",
      )}
    >
      <span className="font-medium">{title}</span>
      {about && <span className="text-xs text-muted-foreground">{about}</span>}
    </Link>
  );
}

export const CARDS = "grid gap-3 sm:grid-cols-2";
