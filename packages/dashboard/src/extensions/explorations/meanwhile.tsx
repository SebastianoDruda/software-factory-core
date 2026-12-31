// While Doodle draws in the planning window: another one that asks the team
// something, to answer meanwhile.

import { ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";

import { StateMark } from "@/components/exploration-state";
import { titleShown } from "@/lib/exploration-title";

import { useInPopup } from "./in-popup";

export function Meanwhile() {
  const t = useTranslation().t;
  const next = useInPopup()?.next;
  if (!next) return null;
  return (
    <button
      type="button"
      onClick={next.go}
      className="mt-1 flex w-full max-w-[440px] cursor-pointer items-center gap-2.5 rounded-[11px] border border-[#f0d9a8] bg-[#fff8ec] px-3 py-2.5 text-left hover:border-[#d9962a]"
    >
      <StateMark state="asks" />
      <span className="min-w-0 flex-1">
        <span className="block text-[12px] text-[#8a5a12]">
          {t("planningWindow.meanwhile")}
        </span>
        <span className="block truncate text-[13.5px] font-semibold">
          {titleShown(next.title, t)}
        </span>
      </span>
      <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
    </button>
  );
}
