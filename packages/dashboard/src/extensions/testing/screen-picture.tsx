// The picture of the empty Testing page: the people's faces beside a screen
// of their app.

import type { Face } from "@/api/client";
import { PersonaFace } from "@/components/kobold-face";

export function ScreenPicture({ faces }: Readonly<{ faces: Face[] }>) {
  return (
    <div className="flex items-end gap-4">
      <div className="flex -space-x-1.5">
        {faces.map((face, at) => (
          <PersonaFace
            key={`${face.hat}-${face.color}-${String(at)}`}
            face={face}
            size={44}
            className="rounded-[12px] ring-2 ring-card"
          />
        ))}
      </div>
      <svg width={66} height={96} viewBox="0 0 66 96">
        <rect
          x={1}
          y={1}
          width={64}
          height={94}
          rx={11}
          fill="var(--card)"
          stroke="var(--border)"
          strokeWidth={2}
        />
        <rect x={24} y={7} width={18} height={4} rx={2} fill="var(--border)" />
        <rect
          x={10}
          y={19}
          width={46}
          height={22}
          rx={5}
          fill="var(--surface-2)"
        />
        <rect
          x={10}
          y={48}
          width={38}
          height={5}
          rx={2.5}
          fill="var(--border)"
        />
        <rect
          x={10}
          y={58}
          width={28}
          height={5}
          rx={2.5}
          fill="var(--border)"
        />
        <rect
          x={10}
          y={74}
          width={46}
          height={11}
          rx={5.5}
          fill="var(--primary)"
        />
      </svg>
    </div>
  );
}
