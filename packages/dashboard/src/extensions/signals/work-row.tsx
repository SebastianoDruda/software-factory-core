// While Sieve works, the stack is one slim row: Sieve's face, what it does
// right now in a few words, how far it is, Stop, and a thin line along the
// bottom. The count and the line move only when something is done.

import { useTranslation } from "react-i18next";

import { messageOf, post } from "@/api/client";
import type { SortingView } from "@/api/schemas/signals";

import { BusyRow } from "./busy-row";
import { SieveFace } from "./sieve-bits";

export function WorkRow({
  sorting,
  onSaid,
}: Readonly<{ sorting: SortingView; onSaid: (said: string) => void }>) {
  const t = useTranslation().t;
  const done = sorting.progress?.done ?? 0;
  const of = sorting.progress?.of ?? 0;
  return (
    <BusyRow
      face={<SieveFace />}
      end={
        <>
          <span className="text-[13px] whitespace-nowrap text-muted-foreground">
            {t("signals.sieve.progress", { done, of })}
          </span>
          <button
            type="button"
            onClick={() => {
              post("/api/kobble/signals/stop", {}).catch((error: unknown) => {
                onSaid(messageOf(error));
              });
            }}
            className="cursor-pointer rounded-md px-1.5 py-1 text-[12.5px] font-medium text-blue hover:bg-wash"
          >
            {t("signals.sieve.stop")}
          </button>
        </>
      }
      line={{ done, of, label: t("signals.sieve.progressLabel") }}
    >
      <p
        role="status"
        className="m-0 truncate text-[14px] font-medium motion-safe:animate-pulse"
      >
        {sorting.doing ?? t("signals.sieve.reading")}
      </p>
    </BusyRow>
  );
}
