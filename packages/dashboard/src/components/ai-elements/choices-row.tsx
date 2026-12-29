// What every answer's row is made of (choices.tsx, choices-own.tsx): its
// frame, its number or icon, and its tick when several may be picked.

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

// The agreed look's measures (decision 0110), as drawn.
export const ANSWER =
  "flex min-h-12 w-full items-center gap-[11px] rounded-[11px] border px-3 py-2.5 text-left";
export const NUMBER =
  "grid size-6 flex-none place-items-center rounded-[7px] text-[12.5px] font-semibold";

// The row's start: its number, else its icon.
export function RowStart({
  number,
  icon,
  lit,
}: Readonly<{ number: number | null; icon: ReactNode; lit: boolean | null }>) {
  if (number !== null)
    return (
      <kbd
        className={cn(
          NUMBER,
          "bg-ground font-sans text-[#475067] group-hover/row:bg-blue group-hover/row:text-white",
          lit && "bg-blue text-white",
        )}
      >
        {number}
      </kbd>
    );
  if (!icon) return null;
  return (
    <span className="size-4 shrink-0 text-muted-foreground [&_svg]:size-4 [&_svg]:stroke-[1.8]">
      {icon}
    </span>
  );
}

export function Tick({ on }: Readonly<{ on: boolean }>) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-4 flex-none place-items-center rounded-[4px] border-[1.5px] transition-colors",
        on ? "border-blue bg-blue" : "border-[#c4c7cf]",
      )}
    >
      {on && (
        <span className="h-1 w-2 -translate-y-px -rotate-45 border-b-2 border-l-2 border-white" />
      )}
    </span>
  );
}
