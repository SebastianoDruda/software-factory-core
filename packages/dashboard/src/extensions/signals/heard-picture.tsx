// The picture of the empty Signals page: what people say, in the colours
// Signals gives a bug, an idea and feedback, above the people's faces, on its
// way to Sieve.

import type { Face } from "@/api/client";
import { KoboldHead, PersonaFace } from "@/components/kobold-face";
import { memberOf } from "@/lib/kobolds";

const SAID = [
  ["var(--type-bug)", 24],
  ["var(--type-request)", 18],
  ["var(--type-feedback)", 22],
] as const;

// A speech bubble with two lines of text in it.
function Said({ color, width }: Readonly<{ color: string; width: number }>) {
  return (
    <svg width={44} height={34} viewBox="0 0 44 34">
      <path
        d="M7 1.5 H37 A5.5 5.5 0 0 1 42.5 7 V19 A5.5 5.5 0 0 1 37 24.5 H18 L11 31 V24.5 H7 A5.5 5.5 0 0 1 1.5 19 V7 A5.5 5.5 0 0 1 7 1.5 Z"
        fill="var(--card)"
        stroke="var(--border)"
        strokeWidth={1.5}
      />
      <rect
        x={9}
        y={8}
        width={width}
        height={4}
        rx={2}
        fill={color}
        opacity={0.35}
      />
      <rect
        x={9}
        y={15}
        width={width - 8}
        height={4}
        rx={2}
        fill="var(--surface-2)"
      />
    </svg>
  );
}

export function HeardPicture({ faces }: Readonly<{ faces: Face[] }>) {
  const sieve = memberOf("sorter");
  return (
    <div className="flex items-end gap-5">
      <div className="grid gap-1.5">
        <div className="flex justify-center gap-1">
          {SAID.map(([color, width]) => (
            <Said key={color} color={color} width={width} />
          ))}
        </div>
        <div className="flex justify-center -space-x-1.5">
          {faces.map((face, index) => (
            <PersonaFace
              key={`${face.hat}-${face.color}-${String(index)}`}
              face={face}
              size={44}
              className="rounded-[12px] ring-2 ring-card"
            />
          ))}
        </div>
      </div>
      <KoboldHead size={52} hat={sieve.hat} color={sieve.color} />
    </div>
  );
}
