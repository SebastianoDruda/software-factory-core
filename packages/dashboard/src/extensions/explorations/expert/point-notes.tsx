// What the team asked, in one quiet line above the Expert's point, when the
// point answers an @Expert question.

import { CornerDownRight } from "lucide-react";
import { useTranslation } from "react-i18next";

export function AskedLine({ asked }: Readonly<{ asked?: string }>) {
  const t = useTranslation().t;
  if (!asked) return null;
  const words = asked.replace(/^@Expert\s*/i, "");
  return (
    <p className="flex min-w-0 items-start gap-1.5 text-[12px] text-muted-foreground">
      <CornerDownRight aria-hidden className="mt-0.5 size-3 flex-none" />
      <span className="min-w-0">
        <span className="font-semibold">{t("expert.youAsked")}</span> {words}
      </span>
    </p>
  );
}
