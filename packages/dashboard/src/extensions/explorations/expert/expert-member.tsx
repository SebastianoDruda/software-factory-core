// What the Expert says in the chat, in its violet frame: its small face and
// name stand in the box, what it says under them.

import { type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { KoboldHead } from "@/components/kobold-face";
import { cn } from "@/lib/utils";

import { AgentName } from "../agent-name";
import { EXPERT } from "./expert-face";

export function Member({
  anchor,
  mark,
  children,
}: Readonly<{ anchor?: string; mark?: ReactNode; children: ReactNode }>) {
  return (
    <div
      id={anchor}
      className={cn(
        "grid max-w-[94%] gap-1 rounded-[11px] border border-[#6d4ad8]/30 bg-[#f7f4fe] px-3 py-2 text-[13px]",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <Who />
        {mark}
      </div>
      {children}
    </div>
  );
}

function Who() {
  const t = useTranslation().t;
  return (
    <span className="flex items-center gap-1.5">
      <KoboldHead size={20} hat={EXPERT.hat} color={EXPERT.color} />
      <AgentName
        agent="expert"
        className="text-[13px] font-semibold text-[#6d4ad8]"
      >
        {t("expert.name")}
      </AgentName>
    </span>
  );
}
