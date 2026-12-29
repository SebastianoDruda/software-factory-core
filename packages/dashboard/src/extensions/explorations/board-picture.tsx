// The picture of the empty Planning page: Doodle beside a small board, with
// an idea, two ways it could work, and the one agreed on.

import { KoboldHead } from "@/components/kobold-face";
import { memberOf } from "@/lib/kobolds";

// A card on the board with two lines of text in it.
function BoardCard({
  x,
  y,
  color,
  agreed = false,
}: Readonly<{ x: number; y: number; color: string; agreed?: boolean }>) {
  return (
    <g transform={`translate(${String(x)} ${String(y)})`}>
      <rect
        width={48}
        height={30}
        rx={6}
        fill="var(--card)"
        stroke={agreed ? "var(--primary)" : "var(--border)"}
        strokeWidth={1.5}
      />
      <rect
        x={8}
        y={8}
        width={24}
        height={4}
        rx={2}
        fill={color}
        opacity={0.5}
      />
      <rect x={8} y={17} width={32} height={4} rx={2} fill="var(--surface-2)" />
    </g>
  );
}

export function BoardPicture() {
  const doodle = memberOf("explorer");
  return (
    <div className="flex items-end gap-3">
      <KoboldHead size={52} hat={doodle.hat} color={doodle.color} />
      <svg width={152} height={84} viewBox="0 0 152 84">
        <path
          d="M50 42 C74 42 70 17 98 17 M50 42 C74 42 70 67 98 67"
          fill="none"
          stroke="var(--border)"
          strokeWidth={1.5}
        />
        <BoardCard x={2} y={27} color={doodle.color} />
        <BoardCard x={98} y={2} color="var(--type-request)" />
        <BoardCard x={98} y={52} color="var(--type-feedback)" agreed />
      </svg>
    </div>
  );
}
