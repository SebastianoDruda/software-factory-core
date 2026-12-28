// A slim row for work that takes a while: a face, what it does now in a few
// words that pulse, what can be said or done beside them, and a thin line
// along the bottom when how far it is is known. With reduced motion it all
// stands still and reads the same.

import type { ReactNode } from "react";

export function BusyRow({
  face,
  children,
  end,
  line,
}: Readonly<{
  face: ReactNode;
  children: ReactNode;
  end?: ReactNode;
  line?: Readonly<{ done: number; of: number; label: string }> | null;
}>) {
  return (
    <div className="relative mb-2 flex items-center gap-3 overflow-hidden rounded-[14px] border border-border bg-panel py-[11px] pr-4 pb-[13px] pl-3.5">
      {face}
      <div className="min-w-0 flex-1">{children}</div>
      {end}
      {line && (
        <div
          role="progressbar"
          aria-label={line.label}
          aria-valuemin={0}
          aria-valuemax={line.of}
          aria-valuenow={line.done}
          className="absolute inset-x-0 bottom-0 h-[3px] bg-secondary"
        >
          <span
            className="block h-full bg-[#0f7f8c] motion-safe:transition-[width] motion-safe:duration-500"
            style={{
              width: `${String(line.of ? Math.min(100, Math.round((line.done / line.of) * 100)) : 0)}%`,
            }}
          />
        </div>
      )}
    </div>
  );
}
