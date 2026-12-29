// What a ticket's row says: its title, one line, and what stands out about it.

import { useTranslation } from "react-i18next";

import type { SignalRow } from "@/api/client";
import type { SortGroup } from "@/api/schemas/signals";

import { CaughtLine } from "./caught-line";
import { KoboldFaceOf } from "./sieve-bits";
import { TryOutHintPill } from "./try-out-hint";
import { wouldOf } from "./way-out";

// The one line under the title: why it is where it is.
const lineOf = (group: SortGroup): string =>
  group.why || (wouldOf(group) ?? group.about);

// With a question of Doodle's before the plan, the row asks it.
function Line({ group }: Readonly<{ group: SortGroup }>) {
  const t = useTranslation().t;
  const state = group.plan?.state;
  if (state === "asking" || state === "due")
    return (
      <span className="flex items-center gap-1.5 text-[13px] text-[#8a5a00]">
        <KoboldFaceOf who="explorer" size={18} />
        <span className="line-clamp-1 min-w-0 break-words">
          {group.plan?.question?.ask ?? t("signals.plan.planning")}
        </span>
      </span>
    );
  return (
    <span className="line-clamp-1 text-[13px] break-words text-muted-foreground">
      {lineOf(group)}
    </span>
  );
}

export function ThingWords({
  group,
  signals,
  open,
}: Readonly<{
  group: SortGroup;
  signals: SignalRow[];
  open: boolean;
}>) {
  const { t, i18n } = useTranslation();
  return (
    <span className="min-w-0 flex-1">
      <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
        <span className="text-[15px] font-medium break-words">
          {group.title}
        </span>
        {group.fresh.length > 0 && (
          <span className="rounded-full bg-wash px-2 py-px text-[11.5px] font-semibold text-blue">
            {t("signals.sieve.plusNew", { count: group.fresh.length })}
          </span>
        )}
        {group.type === "bug" && <TryOutHintPill tryOut={group.tryOut} />}
      </span>
      {!open && <Line group={group} />}
      <CaughtLine signals={signals} />
      {group.again && (
        <span className="block text-[12.5px] font-medium text-[#8a5a00]">
          {t("signals.sieve.again", {
            when: new Date(group.again.dismissed).toLocaleDateString(
              i18n.language,
              { day: "numeric", month: "short" },
            ),
            count: group.again.people,
          })}
        </span>
      )}
      {group.recurs?.length && (
        <span className="block text-[12.5px] text-muted-foreground">
          {t("signals.sieve.recurring", { count: group.recurs.length })}
        </span>
      )}
      {group.failed && (
        <span className="block text-[12.5px] font-medium text-[#8a5a00]">
          {group.failed}
        </span>
      )}
      {group.ticket?.number === null && (
        <span className="block text-[12.5px] text-muted-foreground">
          {t("signals.sieve.board.notYet")}
        </span>
      )}
    </span>
  );
}
