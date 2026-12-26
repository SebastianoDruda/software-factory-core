// Mimic, the tester kobold, as the Factory page shows it while it tries what
// Bolt built: on the card, in its panel, on the step of How it builds, and
// over the page it wrote.

import { useTranslation } from "react-i18next";

import { KoboldHead } from "@/components/kobold-face";
import { memberOf } from "@/lib/kobolds";

const MIMIC = memberOf("tester");

export const MIMIC_NAME = MIMIC.name;

export function MimicFace({
  size,
  className,
}: Readonly<{ size: number; className?: string }>) {
  return (
    <KoboldHead
      size={size}
      hat={MIMIC.hat}
      color={MIMIC.color}
      className={className}
    />
  );
}

// "Mimic is trying it", on the card and over the live steps.
export function MimicTrying({ size = 30 }: Readonly<{ size?: number }>) {
  const t = useTranslation().t;
  return (
    <span className="flex w-0 min-w-full items-center gap-2 text-[13px] font-semibold">
      <MimicFace size={size} className="flex-none motion-safe:animate-bob" />
      <span className="min-w-0 break-words">{t("factory.panel.trying")}</span>
    </span>
  );
}

// Over the card's page: whose page it is.
export function MimicsPage() {
  const t = useTranslation().t;
  return (
    <p className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
      <MimicFace size={22} />
      {t("factory.review.page")}
    </p>
  );
}
