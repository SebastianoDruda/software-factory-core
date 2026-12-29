// A card in Review on the board: what the person should decide, the lines
// left open by name and, where Kobble merges itself, a small Merge. A card
// that clashes with main has its button on the clash line instead
// (conflict-box.tsx); one whose merge stopped, on the message above the
// columns (halted-cards.tsx). One with an open question has none: the answer
// is what to do (waiting-card.tsx).

import { GitMerge } from "lucide-react";
import { createContext, use } from "react";
import { useTranslation } from "react-i18next";

import type { FactoryCard } from "@/api/schemas/factory";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { openLines, RESULT_LOOK } from "@/lib/result-look";
import { CardLine } from "@/components/card-line";

import { TryingLine } from "./open-lines";
import { useMerge } from "./use-merge";
import { askBeforeMerge, type Ask } from "./verdict-sign";

// Whether Kobble merges a pull request itself here.
export const MergesHere = createContext(false);

// The cards whose merge or Resolve stopped, or that wait on a question: the
// message above the columns says it, with the one thing to do.
export const StoppedCards = createContext<ReadonlySet<number>>(new Set());

export const stoppedCards = (
  halted: readonly { number: number }[] = [],
  waiting: readonly { number: number }[] = [],
): ReadonlySet<number> =>
  new Set([...halted, ...waiting].map((one) => one.number));

export function ReviewOnCard({ card }: Readonly<{ card: FactoryCard }>) {
  const t = useTranslation().t;
  const merges = use(MergesHere);
  const stopped = use(StoppedCards).has(card.number);
  const open = openLines(card.proven);
  const canMerge =
    merges &&
    card.pullRequestState === "open" &&
    !card.conflict &&
    !card.merging &&
    !stopped &&
    !card.openRun;
  return (
    <>
      {card.verdict?.say && (
        <p className="w-full text-xs leading-[1.4] break-words">
          {card.verdict.say}
        </p>
      )}
      {open.length > 0 && (
        <ul className="grid w-full gap-0.5 text-xs leading-[1.4] break-words text-muted-foreground">
          {open.map(({ result, text }, at) => {
            const { Icon, icon } = RESULT_LOOK[result];
            return (
              <li key={`${String(at)}-${text}`} className="flex gap-1.5">
                <Icon
                  role="img"
                  aria-label={t(`factory.review.group.${result}`)}
                  className={cn("mt-0.5 size-3 flex-none", icon)}
                />
                <span className="min-w-0">
                  <CardLine text={text} />
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {card.openRun && <TryingLine run={card.openRun} kind={null} />}
      {canMerge && (
        <SmallMerge
          number={card.number}
          ask={askBeforeMerge(t, card.proven, card.verdict)}
        />
      )}
    </>
  );
}

function SmallMerge({
  number,
  ask,
}: Readonly<{ number: number; ask: Ask | null }>) {
  const t = useTranslation().t;
  const merge = useMerge(number, ask, () => undefined);
  return (
    <span
      className="grid w-full gap-1.5"
      onClick={(event) => {
        event.stopPropagation();
      }}
      onKeyDown={(event) => {
        event.stopPropagation();
      }}
    >
      <Button
        size="sm"
        variant="ring"
        className="w-fit"
        busy={merge.busy}
        onClick={merge.press}
      >
        <GitMerge aria-hidden />
        {t(merge.busy ? "factory.panel.merging" : "factory.panel.merge")}
      </Button>
      {merge.ask}
      {merge.problem && (
        <span className="text-xs text-destructive">{merge.problem}</span>
      )}
    </span>
  );
}
