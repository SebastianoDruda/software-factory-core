// A card whose pull request clashes with main: one line that says so and one
// button, on the spot. Merge brings main in, settles the clash, runs all
// tests and merges, and asks first as every Merge does (use-merge.tsx).
// Where Kobble does not merge itself the button is Resolve: the same without
// merging. The card then says where it is (merging-line.tsx). A card whose
// merge stopped says it above the columns instead (halted-cards.tsx), and so
// does one that waits on a question (waiting-card.tsx).

import {
  GitMerge,
  LoaderCircle,
  type LucideIcon,
  TriangleAlert,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { messageOf, post } from "@/api/client";
import type { FactoryCard } from "@/api/schemas/factory";

import { useMerge } from "./use-merge";
import { askBeforeMerge } from "./verdict-sign";

export function ConflictBox({
  card,
  merges,
}: Readonly<{ card: FactoryCard; merges: boolean }>) {
  const t = useTranslation().t;
  return (
    <span
      className="flex w-full flex-col gap-1.5 rounded-md bg-type-bug/8 px-2 py-1.5 text-xs leading-snug text-type-bug"
      onClick={(event) => {
        event.stopPropagation();
      }}
      onKeyDown={(event) => {
        event.stopPropagation();
      }}
    >
      <span className="flex items-center gap-1.5 font-medium">
        <TriangleAlert
          aria-hidden
          strokeWidth={2}
          className="size-3 flex-none"
        />
        {t("factory.conflict.clashes")}
      </span>
      {merges ? <Merge card={card} /> : <Resolve number={card.number} />}
    </span>
  );
}

function Merge({ card }: Readonly<{ card: FactoryCard }>) {
  const t = useTranslation().t;
  const merge = useMerge(
    card.number,
    askBeforeMerge(t, card.proven, card.verdict),
    () => undefined,
  );
  return (
    <>
      <Ask
        busy={merge.busy}
        label={t("factory.conflict.merge")}
        icon={GitMerge}
        onPress={merge.press}
      />
      {merge.ask && <span className="text-foreground">{merge.ask}</span>}
      {merge.problem && (
        <span className="text-muted-foreground">{merge.problem}</span>
      )}
    </>
  );
}

function Resolve({ number }: Readonly<{ number: number }>) {
  const t = useTranslation().t;
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const press = () => {
    setBusy(true);
    setProblem(null);
    post("/api/kobble/factory/resolve", { number })
      .then(
        () => {
          post("/api/work/refresh").catch(() => undefined);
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
      <Ask busy={busy} label={t("factory.conflict.resolve")} onPress={press} />
      {problem && <span className="text-muted-foreground">{problem}</span>}
    </>
  );
}

function Ask({
  busy,
  label,
  icon: Icon,
  onPress,
}: Readonly<{
  busy: boolean;
  label: string;
  icon?: LucideIcon;
  onPress: () => void;
}>) {
  return (
    <button
      type="button"
      disabled={busy}
      onClick={onPress}
      className="inline-flex h-[22px] items-center gap-1 self-end rounded-md border border-type-bug/30 bg-card px-2 font-medium text-type-bug hover:bg-type-bug/10 disabled:opacity-60"
    >
      {busy && <LoaderCircle aria-hidden className="size-3 animate-spin" />}
      {!busy && Icon && <Icon aria-hidden strokeWidth={2} className="size-3" />}
      {label}
    </button>
  );
}

// A card whose clash the builder was asked to settle: what happens now.
export function ResolvingLine() {
  const t = useTranslation().t;
  return (
    <span className="flex w-full items-center gap-1.5 rounded-md bg-muted px-2 py-1.5 text-xs leading-snug text-muted-foreground">
      <GitMerge aria-hidden strokeWidth={2} className="size-3 flex-none" />
      {t("factory.conflict.resolving")}
    </span>
  );
}
