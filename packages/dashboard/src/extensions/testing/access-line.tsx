// The quiet line of the Testing page: all there, or never tried, with Check
// again.

import { CircleCheck, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { ProblemBox } from "@/components/layout/problem-box";
import { Button } from "@/components/ui/button";

import type { Access } from "./use-access";

// The quiet line: all there, or a project that was never tried.
export function Line({
  children,
  access,
}: Readonly<{ children: ReactNode; access: Access }>) {
  const t = useTranslation().t;
  return (
    <div className="mt-3 grid gap-2">
      {access.problem && (
        <ProblemBox title={t("testing.access.failed")} text={access.problem} />
      )}
      <p className="flex min-h-8 flex-wrap items-center gap-x-2.5 gap-y-1 px-1 text-[13px] text-muted-foreground">
        <CircleCheck aria-hidden className="size-4 flex-none text-success" />
        <span className="min-w-0 flex-[1_1_180px]">{children}</span>
        <Button
          size="pill-sm"
          variant="ghost"
          busy={access.busy}
          onClick={access.check}
        >
          <RefreshCw aria-hidden />
          {t("testing.access.again")}
        </Button>
      </p>
    </div>
  );
}

// A project with people or tests that was never tried: only the offer.
export function CheckLine({ access }: Readonly<{ access: Access }>) {
  const t = useTranslation().t;
  return (
    <div className="mt-3 grid gap-2">
      {access.problem && (
        <ProblemBox title={t("testing.access.failed")} text={access.problem} />
      )}
      <p className="flex flex-wrap items-center gap-x-2 px-1 text-[13px] text-muted-foreground">
        {t("testing.access.never")}
        <Button
          size="pill-sm"
          variant="ghost"
          busy={access.busy}
          onClick={access.check}
        >
          <RefreshCw aria-hidden />
          {t("testing.access.again")}
        </Button>
      </p>
    </div>
  );
}
