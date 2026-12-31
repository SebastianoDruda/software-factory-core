// The planning window: an exploration's page over the page the team is on, made
// smaller, with a tab for each when several go on at once. Hidden, Doodle goes
// on with all of them, and a small bar under the page says how far each is. It
// opens when a page starts an exploration (Explore on a signal); it never
// jumps from one to another by itself. Made big, it is the whole page.

import { Plus } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import type { ExplorationRow } from "@/api/schemas/explorations";
import { useExplorations } from "@/api/use-explorations";
import { StateMark, stateOf, stateWords } from "@/components/exploration-state";
import { KoboldHead } from "@/components/kobold-face";
import { titleShown } from "@/lib/exploration-title";
import { memberOf } from "@/lib/kobolds";
import { cn } from "@/lib/utils";

import { Unsent } from "./chat-pictures";
import { ExplorationPage } from "./exploration-page";
import { type InPopup, PopupContext } from "./in-popup";
import { useOpenPlans } from "./open-plans";
import { useTalkDraft } from "./talk-panel";

type Plan = Readonly<{ id: string; row: ExplorationRow | undefined }>;

export function PlanningPopup({ hidden }: Readonly<{ hidden: boolean }>) {
  const { ids, at, show, close } = useOpenPlans();
  const [whole, setWhole] = useState(false);
  const { data } = useExplorations(ids.length > 0);
  const rows = [...(data?.exploring ?? []), ...(data?.done ?? [])];
  const plans = ids.map((id) => ({
    id,
    row: rows.find((one) => one.id === id),
  }));
  // Dropped or handed off while it was hidden: nothing left to do with it.
  const over = plans.find(
    ({ id, row }) => id !== at && row && row.status !== "exploring",
  )?.id;
  useEffect(() => {
    if (over) close(over);
  }, [over, close]);
  const hide = () => {
    show(null);
  };
  if (plans.length === 0) return null;
  if (at === null)
    return hidden ? null : <GoingOn plans={plans} onShow={show} />;
  return (
    <Window whole={whole} onHide={hide}>
      {plans.length > 1 && (
        <Tabs plans={plans} at={at} onShow={show} onHide={hide} />
      )}
      {plans.map(({ id }) => (
        <Kept
          key={id}
          id={id}
          shown={id === at}
          popup={{
            whole,
            onWhole: () => {
              setWhole(!whole);
            },
            onHide: hide,
            onGone: () => {
              close(id);
            },
            next: nextAsking(plans, id, show),
          }}
        />
      ))}
    </Window>
  );
}

// Another one that asks the team something.
function nextAsking(
  plans: Plan[],
  id: string,
  show: (id: string) => void,
): InPopup["next"] {
  const next = plans.find(
    (one) => one.id !== id && one.row && stateOf(one.row) === "asks",
  );
  return next?.row
    ? {
        title: next.row.title,
        go: () => {
          show(next.id);
        },
      }
    : null;
}

// Only the one shown is drawn; what was typed in the others stays.
function Kept({
  id,
  shown,
  popup,
}: Readonly<{ id: string; shown: boolean; popup: InPopup }>) {
  const draft = useTalkDraft();
  if (!shown)
    return <Unsent words={draft.text} pictures={draft.pictures.pictures} />;
  return (
    <PopupContext value={popup}>
      <div className="min-h-0 flex-1">
        <ExplorationPage id={id} draft={draft} />
      </div>
    </PopupContext>
  );
}

function Window({
  whole,
  onHide,
  children,
}: Readonly<{
  whole: boolean;
  onHide: () => void;
  children: ReactNode;
}>) {
  const t = useTranslation().t;
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    box.current?.focus();
  }, []);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      // What is open over it (a list, a question, full screen) closes first.
      const above = document.querySelector(
        "[data-radix-popper-content-wrapper], [role=dialog][data-state=open], [role=alertdialog][data-state=open], [data-full-screen]",
      );
      if (event.key === "Escape" && !event.defaultPrevented && !above) onHide();
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
    };
  }, [onHide]);
  return (
    <div
      className={cn(
        "fixed inset-0 z-40 grid place-items-center bg-[#141824]/30",
        !whole && "sm:p-4",
      )}
      onClick={(event) => {
        if (event.target === event.currentTarget) onHide();
      }}
    >
      <section
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label={t("planningWindow.title")}
        tabIndex={-1}
        className={cn(
          "flex h-full w-full flex-col overflow-hidden bg-card outline-none",
          !whole &&
            "sm:max-h-[860px] sm:max-w-[1320px] sm:rounded-[20px] sm:shadow-[0_30px_80px_-20px_rgb(20_24_36/0.5)]",
        )}
      >
        {children}
      </section>
    </div>
  );
}

function Tabs({
  plans,
  at,
  onShow,
  onHide,
}: Readonly<{
  plans: Plan[];
  at: string;
  onShow: (id: string) => void;
  onHide: () => void;
}>) {
  const t = useTranslation().t;
  return (
    <div className="flex flex-none items-end gap-1 overflow-x-auto bg-[#eef0f4] px-3 pt-2">
      <div
        role="tablist"
        aria-label={t("planningWindow.going")}
        className="flex min-w-0 items-end gap-1"
      >
        {plans.map(({ id, row }) => {
          const state = stateOf(row);
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={id === at}
              onClick={() => {
                onShow(id);
              }}
              className={cn(
                "flex max-w-[330px] min-w-0 cursor-pointer items-center gap-2 rounded-t-[11px] px-3.5 py-2 text-left text-[13px]",
                id === at
                  ? "bg-card font-semibold"
                  : "text-muted-foreground hover:bg-white/60",
              )}
            >
              <StateMark state={state} />
              <span className="truncate">
                {titleShown(row?.title ?? "", t)}
              </span>
              <span
                className={cn(
                  "flex-none text-[12px] font-normal",
                  state === "asks" ? "text-[#8a5a12]" : "text-muted-foreground",
                )}
              >
                {stateWords(state, t)}
              </span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={onHide}
        className="mb-1 ml-1 flex flex-none cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 text-[12.5px] text-muted-foreground hover:bg-white/60"
      >
        <Plus aria-hidden className="size-3.5" />
        {t("planningWindow.another")}
      </button>
    </div>
  );
}

// Hidden: what goes on, above Sprocket's bar.
function GoingOn({
  plans,
  onShow,
}: Readonly<{ plans: Plan[]; onShow: (id: string) => void }>) {
  const t = useTranslation().t;
  const doodle = memberOf("explorer");
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[4.5rem] z-20 flex justify-center px-4 md:left-56">
      <div
        role="group"
        aria-label={t("planningWindow.going")}
        className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-border bg-card py-1.5 pr-2 pl-3 shadow-[0_12px_32px_-10px_rgb(20_24_36/0.35)]"
      >
        <KoboldHead size={28} hat={doodle.hat} color={doodle.color} />
        {plans.map(({ id, row }) => {
          const state = stateOf(row);
          return (
            <button
              key={id}
              type="button"
              title={stateWords(state, t)}
              onClick={() => {
                onShow(id);
              }}
              className="flex max-w-[300px] min-w-0 cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-medium hover:bg-wash"
            >
              <StateMark state={state} />
              <span className="sr-only">{stateWords(state, t)}</span>
              <span className="truncate">
                {titleShown(row?.title ?? "", t)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
