// The empty page of a stage: a page that never had anything says what a
// person gets there, with the one button that begins it (none when the page
// has the field that begins), in one calm card under the page's title
// (docs/design/patterns/empty.md). Opening it starts nothing; only its
// buttons do.

import type { ReactNode } from "react";

import { CARD } from "@/components/page-bits";
import { cn } from "@/lib/utils";

export function EmptyPage({
  picture,
  title,
  text,
  action,
  quiet,
}: Readonly<{
  // Drawn from the kobolds' and people's faces.
  picture: ReactNode;
  // What a person gets, not what is missing.
  title: string;
  // One or two sentences.
  text: string;
  // The one dark button that begins. Left out when the page itself has the
  // field that begins.
  action?: ReactNode;
  // The way past it, when there is one: quiet buttons under the text.
  quiet?: ReactNode;
}>) {
  return (
    <section
      data-empty
      className={cn(
        CARD,
        "grid min-h-[min(60vh,460px)] grid-cols-1 content-center justify-items-center gap-3 px-6 py-12 text-center",
      )}
    >
      <div aria-hidden className="grid min-h-24 place-items-center">
        {picture}
      </div>
      <h2 className="mt-4 text-[17px] font-semibold text-balance">{title}</h2>
      <p className="max-w-[46ch] text-[13px] leading-relaxed text-muted-foreground">
        {text}
      </p>
      <div className="mt-2 grid justify-items-center gap-1.5">
        {action}
        {quiet && (
          <div className="flex flex-wrap justify-center gap-1">{quiet}</div>
        )}
      </div>
    </section>
  );
}
