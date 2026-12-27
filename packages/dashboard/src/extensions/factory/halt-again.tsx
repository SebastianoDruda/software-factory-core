// The button that helps after a merge or Resolve stopped: the same again.
// Merge asks first here too, when Mimic's word says to look before merging.

import { GitMerge } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { messageOf, post } from "@/api/client";
import type { FactoryCard } from "@/api/schemas/factory";
import { Button } from "@/components/ui/button";

import { useMerge } from "./use-merge";
import { askBeforeMerge } from "./verdict-sign";

export function MergeAgain({
  card,
  onSent,
}: Readonly<{ card: FactoryCard; onSent?: () => unknown }>) {
  const t = useTranslation().t;
  const merge = useMerge(
    card.number,
    askBeforeMerge(t, card.proven, card.verdict),
    onSent ?? (() => undefined),
  );
  return (
    <>
      <Button
        size="pill"
        variant="outline"
        busy={merge.busy}
        onClick={merge.press}
      >
        <GitMerge aria-hidden />
        {t("factory.halt.mergeAgain")}
      </Button>
      {merge.ask}
      {merge.problem && (
        <p className="text-[13px] text-destructive">{merge.problem}</p>
      )}
    </>
  );
}

export function ResolveAgain({
  number,
  onSent,
}: Readonly<{ number: number; onSent?: () => unknown }>) {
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
      <Button size="pill" variant="outline" busy={busy} onClick={resolve}>
        <GitMerge aria-hidden />
        {t("factory.halt.resolveAgain")}
      </Button>
      {problem && <p className="text-[13px] text-destructive">{problem}</p>}
    </>
  );
}
