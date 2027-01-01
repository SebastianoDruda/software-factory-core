// The button that helps after a Resolve stopped: the same again.

import { GitMerge } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { messageOf, post } from "@/api/client";
import { Button } from "@/components/ui/button";

export function ResolveAgain({
  number,
  onSent,
  dialog = false,
}: Readonly<{
  number: number;
  onSent?: () => unknown;
  // The main button of a window, not one of a panel.
  dialog?: boolean;
}>) {
  const t = useTranslation().t;
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const resolve = () => {
    setBusy(true);
    setProblem(null);
    post("/api/kobble/factory/resolve", { number })
      .then(
        async () => {
          post("/api/work/refresh").catch(() => undefined);
          await onSent?.();
        },
        (error: unknown) => {
          setProblem(messageOf(error));
        },
      )
      .finally(() => {
        setBusy(false);
      });
  };
  return (
    <>
      <Button
        {...(dialog ? {} : ({ size: "sm", variant: "ring" } as const))}
        busy={busy}
        onClick={resolve}
      >
        <GitMerge aria-hidden />
        {t("factory.halt.resolveAgain")}
      </Button>
      {problem && <p className="text-[13px] text-destructive">{problem}</p>}
    </>
  );
}
