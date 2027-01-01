// Parts of an exploration in Sprocket's window (dock.tsx): the line it
// shows in the bar, the strip under its top, and the estimate with Hand off
// under the plan.

import { titleShown } from "@/lib/exploration-title";
import { Send, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { ExplorationPage } from "@/api/client";
import { KoboldHead } from "@/components/kobold-face";
import { Button } from "@/components/ui/button";
import { KOBOLDS } from "@/lib/kobolds";
import { cn } from "@/lib/utils";

import { handOffMissing, missingWords } from "./hand-off-needs";
import { spanWords } from "./span-words";
import { pressHandOff } from "./top-bar-press";
import { useHandOffWords } from "./unfinished-hand-off";

// Sprocket and Doodle side by side: Doodle joined Sprocket's window.
export function Faces({ size = 30 }: Readonly<{ size?: number }>) {
  const explorer = KOBOLDS.find((kobold) => kobold.id === "explorer");
  return (
    <span className="flex flex-none items-center pl-1">
      <KoboldHead size={size} />
      <span className="-ml-2 motion-safe:animate-rise">
        <KoboldHead
          size={size}
          hat={explorer?.hat}
          color={explorer?.color ?? "#e9a23b"}
        />
      </span>
    </span>
  );
}

export const isOpen = (status: string) => status === "exploring";

// The estimate and Hand off, with what is still missing said beside it.
export function HandOffRow({
  page,
  press,
  pending,
}: Readonly<{
  page: ExplorationPage;
  press: (path: string, body: object) => void;
  pending: string | null;
}>) {
  const t = useTranslation().t;
  const { card, board } = page;
  const missing = handOffMissing(board.things, page.unmade);
  const busy = pending === "hand-off" || page.handingOff;
  const words = useHandOffWords(page.exploration, "");
  return (
    <div className="grid flex-none gap-2 border-t border-line-soft bg-card px-4 py-3">
      {missing && !busy && (
        <span className="text-xs leading-snug text-muted-foreground">
          {missingWords(t, missing)}
        </span>
      )}
      <div className="flex items-center gap-3">
        <span className="min-w-0 flex-1 text-[12.5px] text-muted-foreground">
          {card?.estimate
            ? t("explore.card.estimate", { span: spanWords(card.estimate, t) })
            : t("explore.card.noEstimate")}
        </span>
        <Button
          size="sm"
          busy={busy}
          disabled={missing !== null || pending !== null || busy}
          onClick={() => {
            pressHandOff(press);
          }}
        >
          <Send aria-hidden />
          {busy ? t("explore.handingOff") : words}
        </Button>
      </div>
    </div>
  );
}

// In the bar: how far the plan is; a click anywhere on it opens the
// window. Handed off, where the card is, and done.
export function BarLine({
  page,
  onOpen,
  onDone,
}: Readonly<{
  page: ExplorationPage;
  onOpen: () => void;
  onDone: () => unknown;
}>) {
  const t = useTranslation().t;
  const { exploration, talk } = page;
  const open = isOpen(exploration.status);
  const ready = handOffMissing(page.board.things, page.unmade) === null;
  let line = t("explore.dock.waiting");
  const state = exploration.handOff?.state;
  if (state === "sending") line = t("explore.onItsWay");
  else if (state === "failed") line = t("support.handOffCard.failedTitle");
  else if (state === "question") line = t("support.handOffCard.questionTitle");
  else if (state === "kobbles") line = t("support.handOffCard.kobblesTitle");
  else if (!open && exploration.work)
    line = t("explore.dock.handed", { number: exploration.work });
  else if (talk.writing !== null) line = t("explore.dock.thinking");
  else if (ready) line = t("explore.dock.ready");
  const words = (
    <>
      <Faces size={32} />
      <span className="grid min-w-0 flex-1">
        <span className="truncate text-[13px] font-semibold">
          {titleShown(exploration.title, t)}
        </span>
        <span
          className={cn(
            "truncate text-xs text-muted-foreground",
            talk.writing !== null && "motion-safe:animate-pulse",
          )}
        >
          {line}
        </span>
      </span>
    </>
  );
  if (open)
    return (
      <button
        type="button"
        onClick={onOpen}
        className="flex h-full w-full flex-none cursor-pointer items-center gap-2 pr-2.5 pl-2 text-left"
      >
        {words}
      </button>
    );
  return (
    <div className="flex h-full w-full flex-none items-center gap-2 pr-2.5 pl-2">
      {words}
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={t("explore.dock.done")}
        onClick={onDone}
      >
        <X aria-hidden className="size-4" />
      </Button>
    </div>
  );
}

// The plan as a strip under the top, in the window: its title and the way to
// check it. Once it is sent, where it is instead.
export function Strip({
  page,
  onCheck,
}: Readonly<{ page: ExplorationPage; onCheck: () => void }>) {
  const t = useTranslation().t;
  const { exploration } = page;
  const { handOff, work, title } = exploration;
  const look =
    "flex w-full flex-none items-center gap-2.5 border-b border-line-soft bg-muted px-4 py-2 text-left text-[12.5px] motion-safe:animate-rise";
  const name = <span className="min-w-0 flex-1 font-semibold">{title}</span>;
  const label = "font-medium whitespace-nowrap text-blue";
  const where = () => {
    if (handOff?.state === "sending") return t("explore.onItsWay");
    if (!isOpen(exploration.status) && work)
      return t("explore.handedOffAs", { number: work });
    return null;
  };
  const sent = where();
  if (!sent && !isOpen(exploration.status)) return null;
  if (sent)
    return (
      <div className={look}>
        {name}
        <span className={label}>{sent}</span>
      </div>
    );
  const ready = handOffMissing(page.board.things, page.unmade) === null;
  return (
    <button type="button" onClick={onCheck} className={look}>
      {name}
      <span className={label}>
        {ready ? t("explore.dock.check") : t("explore.dock.plan")}
      </span>
    </button>
  );
}
