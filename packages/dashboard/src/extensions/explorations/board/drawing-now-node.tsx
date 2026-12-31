// The card Doodle is drawing (drawing-now.ts): its title as soon as it has
// one, Doodle at work, and a light over where the drawing comes.

import { Handle, Position } from "@xyflow/react";
import { useTranslation } from "react-i18next";

import { KoboldHead } from "@/components/kobold-face";
import { memberOf } from "@/lib/kobolds";

const doodle = memberOf("explorer");

export function DrawingNowNode({ title }: Readonly<{ title: string }>) {
  const t = useTranslation().t;
  return (
    <article
      aria-label={title || t("explore.board.drawingNow")}
      className="relative grid w-[480px] gap-3 rounded-[14px] border border-blue/50 bg-card p-3 motion-safe:animate-making-glow"
    >
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <div className="flex items-center gap-2 text-[13px] font-medium text-muted-foreground">
        <KoboldHead
          size={22}
          hat={doodle.hat}
          color={doodle.color}
          className="motion-safe:animate-bob"
        />
        {t("explore.board.drawingNow")}
      </div>
      {title && (
        <div className="text-[13.5px] leading-snug font-semibold motion-safe:animate-fade-in">
          {title}
        </div>
      )}
      <div
        aria-hidden
        className="relative h-[230px] overflow-hidden rounded-[10px] bg-background"
      >
        <span className="absolute inset-y-0 left-0 w-2/5 bg-gradient-to-r from-transparent via-blue/10 to-transparent motion-safe:animate-run-light" />
      </div>
      <Handle type="source" position={Position.Right} className="opacity-0" />
    </article>
  );
}
