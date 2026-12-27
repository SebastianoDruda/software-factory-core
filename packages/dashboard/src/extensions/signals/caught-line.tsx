// An error of Kobble's own counts up on its signal and on the ticket that
// holds it: "12 times, last today, 0.16.8".

import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { SignalRow } from "@/api/client";

const DAY = 24 * 60 * 60 * 1000;

const dayOf = (at: string | number) => new Date(at).setHours(0, 0, 0, 0);

export function CaughtLine({
  signals,
}: Readonly<{ signals: readonly SignalRow[] }>) {
  const { t, i18n } = useTranslation();
  const [now] = useState(() => Date.now());
  const caught = signals.flatMap((one) =>
    one.caught ? [{ ...one.caught, version: one.version }] : [],
  );
  const last = caught.toSorted((a, b) => b.last.localeCompare(a.last))[0];
  if (!last) return null;
  const days = Math.round((dayOf(last.last) - dayOf(now)) / DAY);
  return (
    <span className="block text-[12.5px] text-muted-foreground">
      {t("signals.caught", {
        count: caught.reduce((sum, one) => sum + one.times, 0),
        when: new Intl.RelativeTimeFormat(i18n.language, {
          numeric: "auto",
        }).format(days, "day"),
        version: last.version,
      })}
    </span>
  );
}
