// A build that did not end by itself: when it was cut off and by what,
// instead of its steps ending in the middle.

import { Unplug } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { CardPanel } from "@/api/schemas/factory";
import type { Locale } from "@/i18n/locale";
import { momentIn } from "@/i18n/format";

import { ICON } from "./card-history";

export function CutOffLine({
  cutOff,
}: Readonly<{ cutOff: NonNullable<CardPanel["cutOff"]> }>) {
  const { t, i18n } = useTranslation();
  return (
    <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
      <Unplug aria-hidden className={ICON} />
      {t(`factory.cutOff.${cutOff.cause}`, {
        when: momentIn(i18n.language as Locale, cutOff.at),
      })}
    </p>
  );
}
