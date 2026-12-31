// Doodle's box on an opened ticket: its face, what it says or asks, and what
// is done with it.

import type { ReactNode } from "react";

import { KoboldFaceOf } from "./sieve-bits";

export function DoodleBox({
  label,
  title,
  right,
  children,
}: Readonly<{
  label: string;
  title: string;
  right?: ReactNode;
  children: ReactNode;
}>) {
  return (
    <section
      aria-label={label}
      className="rounded-[16px] border border-[#f1dcb4] bg-[#fff8ec] p-4"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <KoboldFaceOf who="explorer" size={34} />
        <h3 className="m-0 min-w-0 flex-1 text-[15.5px] font-semibold break-words">
          {title}
        </h3>
        {right}
      </div>
      {children}
    </section>
  );
}

// The line with the buttons, at the foot of the box.
export function BoxFoot({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#f1dcb4] pt-3">
      {children}
    </div>
  );
}
