// A ticket in the list: the round icon of its type, its title, one line, one
// slim button (Fix, Build or Explore) and dismiss. It opens in place
// (thing-open.tsx). Dragged, it moves between groups and into another order;
// without a mouse, Alt with the arrow keys moves it up or down while its
// title has the focus. A ticket given to Bolt stays, saying so.

import { Hourglass, Undo2, X } from "lucide-react";
import { type DragEvent, type KeyboardEvent, type Ref, useState } from "react";
import { useTranslation } from "react-i18next";

import type { SignalRow } from "@/api/client";
import type { ExplorationRow } from "@/api/schemas/explorations";
import type { SortGroup } from "@/api/schemas/signals";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { ExploringButton } from "./exploring-button";
import { MainButton } from "./main-button";
import { ReasonDialog } from "./reason-dialog";
import { KoboldFaceOf } from "./sieve-bits";
import { ThingOpen, type Around, type WithBolt } from "./thing-open";
import { ThingWords } from "./thing-words";
import { TypeIcon } from "./thing-type";
import { allowDrop, dragged, DRAGGED } from "./ticket-group";
import { useAskedOpen, useShownWhenAsked } from "./use-asked-open";
import { type Doing, useThingAct } from "./use-thing-act";
import { NeedButton } from "./need-button";
import { isPlanned, needOf } from "./way-out";

// Dismissing drops the whole idea, so it asks why first; closing the question
// keeps the ticket. Folded it is an ×, opened it says the word.
function Dismiss({
  doing,
  disabled,
  open,
  onDismiss,
}: Readonly<{
  doing: Doing | null;
  disabled: boolean;
  open: boolean;
  onDismiss: (why: string) => Promise<boolean>;
}>) {
  const t = useTranslation().t;
  const [asking, setAsking] = useState(false);
  const word = t("signals.sieve.menu.dismiss");
  return (
    <>
      <Button
        variant="ghost"
        size={open ? "sm" : "icon-sm"}
        title={open ? undefined : word}
        aria-label={open ? undefined : word}
        busy={doing === "dismiss"}
        disabled={disabled}
        onClick={() => {
          setAsking(true);
        }}
        className={open ? "text-muted-foreground" : "text-faint max-sm:hidden"}
      >
        <X aria-hidden />
        {open && word}
      </Button>
      <ReasonDialog
        about="idea"
        open={asking}
        onOpenChange={setAsking}
        onReason={onDismiss}
      />
    </>
  );
}

// What makes a row draggable, and a place to drop another one before it.
const dragProps = (
  group: SortGroup,
  still: boolean,
  onPlaceBefore: (ticket: string) => unknown,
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
  onToggle,
}: Readonly<{
  ref: Ref<HTMLButtonElement>;
  group: SortGroup;
  signals: SignalRow[];
  around: Around;
  open: boolean;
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
      <ThingWords group={group} signals={signals} open={open} />
    </button>
  );
}

// A ticket that left, folded: Bolt has it, or its card waits for Kobble. On
// a phone Bolt's face says the first alone; the second needs its words, on a
// line of their own under the title.
function Gone({ withBolt }: Readonly<{ withBolt: WithBolt }>) {
  const t = useTranslation().t;
  const held = withBolt.held !== null;
  const { got, takeBack } = withBolt;
  return (
    <span
      className={cn(
        "inline-flex min-h-7 flex-none items-center gap-1.5 text-xs font-medium text-muted-foreground",
        held && "max-sm:w-full max-sm:pl-[42px]",
      )}
    >
      {held ? (
        <>
          <Hourglass aria-hidden className="size-3.5 flex-none" />
          {t("signals.sieve.heldRow")}
        </>
      ) : (
        <>
          <KoboldFaceOf who="builder" size={18} />
          <span className="max-w-[230px] truncate max-sm:sr-only">
            {got
              ? t("signals.sieve.withBoltGot", { got })
              : t("signals.sieve.withBolt")}
          </span>
        </>
      )}
      {takeBack && (
        <Button
          size="sm"
          variant="ghost"
          title={t("signals.sieve.takeBack")}
          onClick={takeBack}
        >
          <Undo2 aria-hidden />
          <span className="max-sm:sr-only">{t("signals.sieve.undo")}</span>
        </Button>
      )}
    </span>
  );
}

// At the row's end: that Bolt has it; folded, its button and the ×; opened,
// Dismiss. A planned one has no ×, and with a question no button either.
function RowEnd({
  group,
  acting,
  open,
  withBolt,
  exploring,
  onOpen,
}: Readonly<{
  group: SortGroup;
  acting: ReturnType<typeof useThingAct>;
  open: boolean;
  withBolt?: WithBolt;
  exploring?: ExplorationRow;
  onOpen: () => void;
}>) {
  const { busy: disabled, doing, act } = acting;
  if (exploring) return <ExploringButton row={exploring} />;
  if (withBolt) return open ? null : <Gone withBolt={withBolt} />;
  const dismiss = (
    <Dismiss
      doing={doing}
      disabled={disabled}
      open={open}
      onDismiss={acting.dismiss}
    />
  );
  if (open) return dismiss;
  const planned = isPlanned(group);
  const need = needOf(group);
  if (need) return <NeedButton need={need} onOpen={onOpen} />;
  if (planned && group.plan?.state !== "planned") return null;
  return (
    <>
      <MainButton
        group={group}
        doing={doing}
        disabled={disabled}
        quiet={!planned}
        act={act}
      />
      {!planned && dismiss}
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
  exploring,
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
  // Being explored with Doodle: it stays, saying how far that is.
  exploring?: ExplorationRow;
  onShown: () => void;
  onSaid: (said: string) => void;
}>) {
  const [open, setOpen] = useAskedOpen(false, asked);
  const title = useShownWhenAsked(asked, onShown);
  const acting = useThingAct(group, working, onSaid, withBolt !== undefined);
  const { onPlaceBefore } = around;
  const still = open || (withBolt ?? exploring) !== undefined;
  const toggle = () => {
    setOpen(!open);
  };
  return (
    <article
      aria-label={group.title}
      {...dragProps(group, still, onPlaceBefore)}
      className={cn("bg-panel", !still && "cursor-grab")}
    >
      <div
        className={cn(
          "flex items-center gap-1 py-[11px] pr-2.5 pl-3.5",
          isPlanned(group) && !open && "max-sm:flex-wrap max-sm:justify-end",
          withBolt?.held && !open && "max-sm:flex-wrap",
        )}
      >
        <span className="mr-2 flex-none">
          <TypeIcon type={group.type} />
        </span>
        <TitleButton
          ref={title}
          group={group}
          signals={signals}
          around={around}
          open={open}
          onToggle={toggle}
        />
        <RowEnd
          group={group}
          acting={acting}
          open={open}
          withBolt={withBolt}
          exploring={exploring}
          onOpen={toggle}
        />
      </div>
      {open && (
        <ThingOpen
          group={group}
          signals={signals}
          acting={acting}
          withBolt={withBolt}
          exploring={exploring !== undefined}
          onSaid={onSaid}
        />
      )}
    </article>
  );
}
