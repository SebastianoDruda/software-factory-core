// A ticket in the list: the round icon of its type, its title, one line, one
// slim button (Fix, Build or Explore) and dismiss. It opens in place
// (thing-open.tsx). Dragged, it moves between groups and into another order;
// without a mouse, Alt with the arrow keys moves it up or down while its
// title has the focus. A ticket given to Bolt stays, saying so.

import { X } from "lucide-react";
import type { DragEvent, KeyboardEvent, ReactNode, Ref } from "react";
import { useTranslation } from "react-i18next";

import type { SignalRow } from "@/api/client";
import type { SortGroup } from "@/api/schemas/signals";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { CaughtLine } from "./caught-line";
import { MainButton } from "./main-button";
import { KoboldFaceOf } from "./sieve-bits";
import { ThingOpen, type Around, type WithBolt } from "./thing-open";
import { TypeIcon } from "./thing-type";
import { allowDrop, dragged, DRAGGED } from "./ticket-group";
import { TryOutHintPill } from "./try-out-hint";
import { useAskedOpen, useShownWhenAsked } from "./use-asked-open";
import { type Doing, useThingAct } from "./use-thing-act";
import { wouldOf } from "./way-out";

// The one line under the title: what Sieve would do, else what it says.
const lineOf = (group: SortGroup): string =>
  wouldOf(group) ?? (group.about || group.why);

function ThingWords({
  group,
  signals,
  open,
  note,
}: Readonly<{
  group: SortGroup;
  signals: SignalRow[];
  open: boolean;
  note: ReactNode;
}>) {
  const { t, i18n } = useTranslation();
  return (
    <span className="min-w-0 flex-1">
      <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
        <span className="text-[15px] font-medium break-words">
          {group.title}
        </span>
        {group.fresh.length > 0 && (
          <span className="rounded-full bg-wash px-2 py-px text-[11.5px] font-semibold text-blue">
            {t("signals.sieve.plusNew", { count: group.fresh.length })}
          </span>
        )}
        {group.type === "bug" && <TryOutHintPill tryOut={group.tryOut} />}
      </span>
      {!open && (
        <span className="line-clamp-1 text-[13px] break-words text-muted-foreground">
          {lineOf(group)}
        </span>
      )}
      <CaughtLine signals={signals} />
      {group.again && (
        <span className="block text-[12.5px] font-medium text-[#8a5a00]">
          {t("signals.sieve.again", {
            when: new Date(group.again.dismissed).toLocaleDateString(
              i18n.language,
              { day: "numeric", month: "short" },
            ),
            count: group.again.people,
          })}
        </span>
      )}
      {group.recurs?.length && (
        <span className="block text-[12.5px] text-muted-foreground">
          {t("signals.sieve.recurring", { count: group.recurs.length })}
        </span>
      )}
      {note}
      {group.failed && (
        <span className="block text-[12.5px] font-medium text-[#8a5a00]">
          {group.failed}
        </span>
      )}
      {group.ticket?.number === null && (
        <span className="block text-[12.5px] text-muted-foreground">
          {t("signals.sieve.board.notYet")}
        </span>
      )}
    </span>
  );
}

function Dismiss({
  doing,
  disabled,
  onClick,
}: Readonly<{
  doing: Doing | null;
  disabled: boolean;
  onClick: () => void;
}>) {
  const t = useTranslation().t;
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      title={t("signals.sieve.menu.dismiss")}
      aria-label={t("signals.sieve.menu.dismiss")}
      aria-busy={doing === "dismiss"}
      disabled={disabled}
      onClick={onClick}
      className="text-faint max-sm:hidden"
    >
      <X aria-hidden />
    </Button>
  );
}

// What makes a row draggable, and a place to drop another one before it.
const dragProps = (
  group: SortGroup,
  still: boolean,
  onPlaceBefore: (ticket: string) => void,
) => ({
  draggable: !still,
  onDragStart: (event: DragEvent) => {
    event.dataTransfer.setData(DRAGGED, group.id);
    event.dataTransfer.effectAllowed = "move" as const;
  },
  onDragOver: allowDrop,
  onDrop: (event: DragEvent) => {
    const ticket = dragged(event);
    if (!ticket) return;
    event.stopPropagation();
    if (ticket !== group.id) onPlaceBefore(ticket);
  },
});

// Opens and folds the ticket; Alt with the arrow keys moves it.
function TitleButton({
  ref,
  group,
  signals,
  around,
  open,
  note,
  onToggle,
}: Readonly<{
  ref: Ref<HTMLButtonElement>;
  group: SortGroup;
  signals: SignalRow[];
  around: Around;
  open: boolean;
  note: ReactNode;
  onToggle: () => void;
}>) {
  const onKeyDown = (event: KeyboardEvent) => {
    if (!event.altKey) return;
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    around.onStep(event.key === "ArrowUp" ? -1 : 1);
  };
  return (
    <button
      ref={ref}
      type="button"
      aria-expanded={open}
      aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
      onClick={onToggle}
      onKeyDown={onKeyDown}
      className="flex min-w-0 flex-1 cursor-pointer rounded-md text-left"
    >
      <ThingWords group={group} signals={signals} open={open} note={note} />
    </button>
  );
}

// The button and the X, or that Bolt has it.
function RowEnd({
  group,
  acting,
  withBolt,
}: Readonly<{
  group: SortGroup;
  acting: ReturnType<typeof useThingAct>;
  withBolt: boolean;
}>) {
  const t = useTranslation().t;
  const { busy, doing, leaving, act } = acting;
  if (withBolt)
    return (
      <span className="inline-flex h-7 flex-none items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <KoboldFaceOf who="builder" size={18} />
        <span className="max-sm:sr-only">{t("signals.sieve.withBolt")}</span>
      </span>
    );
  return (
    <>
      <MainButton
        group={group}
        doing={doing}
        disabled={busy || leaving}
        quiet
        act={act}
      />
      <Dismiss
        doing={doing}
        disabled={busy || leaving}
        onClick={() => {
          act("dismiss");
        }}
      />
    </>
  );
}

export function ThingRow({
  group,
  signals,
  working,
  around,
  asked,
  withBolt,
  note,
  onShown,
  onSaid,
}: Readonly<{
  group: SortGroup;
  signals: SignalRow[];
  // What is being done with it now (handed off along with others, too).
  working: Doing | null;
  around: Around;
  // Asked for from elsewhere on the page: it opens and comes into view.
  asked: boolean;
  // Bolt has it: it stays where it was, saying so.
  withBolt?: WithBolt;
  // How it stands with going to Bolt by itself (by-itself.tsx).
  note?: ReactNode;
  onShown: () => void;
  onSaid: (said: string) => void;
}>) {
  const [open, setOpen] = useAskedOpen(false, asked);
  const title = useShownWhenAsked(asked, onShown);
  const acting = useThingAct(group, working, onSaid, withBolt !== undefined);
  const { onPlaceBefore } = around;
  const still = open || withBolt !== undefined;
  return (
    <article
      aria-label={group.title}
      {...dragProps(group, still, onPlaceBefore)}
      className={cn(
        "bg-panel",
        !still && "cursor-grab",
        acting.leaving && "animate-thing-out",
      )}
    >
      <div className="flex items-center gap-1 py-[11px] pr-2.5 pl-3.5">
        <span className="mr-2 flex-none">
          <TypeIcon type={group.type} />
        </span>
        <TitleButton
          ref={title}
          group={group}
          signals={signals}
          around={around}
          open={open}
          note={note}
          onToggle={() => {
            setOpen(!open);
          }}
        />
        {!open && (
          <RowEnd
            group={group}
            acting={acting}
            withBolt={withBolt !== undefined}
          />
        )}
      </div>
      {open && (
        <ThingOpen
          group={group}
          signals={signals}
          acting={acting}
          withBolt={withBolt}
        />
      )}
    </article>
  );
}
