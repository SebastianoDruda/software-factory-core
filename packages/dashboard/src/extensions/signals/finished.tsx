// "Passed on and finished", folded at the end: each ticket with where it went
// (a dismissed one can be put back, and a card Bolt has not started taken
// back), and the signals Sieve put away, each with why and a way back.

import { ChevronDown, Undo2 } from "lucide-react";
import { type MouseEvent, type ReactNode, useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

import type { SortDone, SortingView } from "@/api/schemas/signals";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { onePress } from "./one-press";
import type { Arrange } from "./use-arrange";

// A row's way back: quiet, and busy until the list no longer offers it.
function RowButton(
  props: Readonly<{
    children: ReactNode;
    onClick: (event: MouseEvent) => unknown;
  }>,
) {
  return (
    <Button
      size="sm"
      variant="ghost"
      className="text-muted-foreground"
      {...props}
    />
  );
}

// Where a done one went, as a link (dismissed: no link).
function DoneWhere({ one }: Readonly<{ one: SortDone }>) {
  const t = useTranslation().t;
  const id = one.id ?? "";
  if (one.did === "dismissed")
    return (
      <span className="text-muted-foreground">
        {t("signals.sieve.dismissed")}
      </span>
    );
  const to =
    one.did === "exploration"
      ? `/planning/${encodeURIComponent(id)}`
      : "/factory";
  let where = t(`signals.sieve.doneAt.${one.did}`, { id });
  if (one.held) where = t("words.done.held", { id });
  else if (one.did === "card" && one.column)
    where = t("signals.sieve.doneAt.cardIn", { id, column: one.column });
  return (
    <Link
      to={to}
      className={cn(
        "text-blue no-underline hover:underline",
        !one.held && "whitespace-nowrap",
      )}
    >
      {where}
    </Link>
  );
}

function DoneRow({
  one,
  arrange,
}: Readonly<{ one: SortDone; arrange: Arrange }>) {
  const t = useTranslation().t;
  const at = one.at;
  return (
    <li className="flex flex-wrap items-center gap-x-3 py-1.5">
      <span
        className={cn(
          "min-w-0 flex-1 break-words",
          // Why it waits is a long line: on a phone it goes under the title.
          one.held && "basis-60",
        )}
      >
        {one.title}
        {one.auto !== undefined && (
          <span className="block text-[12.5px] text-muted-foreground">
            {one.auto
              ? t("signals.auto.went", { place: one.auto })
              : t("signals.auto.wentPlain")}
          </span>
        )}
      </span>
      <DoneWhere one={one} />
      {one.takeBack && at && (
        <RowButton onClick={onePress(at, () => arrange.takeBack(at))}>
          <Undo2 aria-hidden />
          {t("signals.sieve.takeBack")}
        </RowButton>
      )}
      {one.back && at && (
        <RowButton onClick={onePress(at, () => arrange.putBack(at))}>
          {t("signals.sieve.putBack")}
        </RowButton>
      )}
    </li>
  );
}

export function Finished({
  sorting,
  arrange,
}: Readonly<{ sorting: SortingView; arrange: Arrange }>) {
  const t = useTranslation().t;
  const [open, setOpen] = useState(false);
  const { done, putAway } = sorting;
  const count = done.length + putAway.length;
  if (count === 0) return null;
  return (
    <section className="mt-6 border-t border-border">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
        }}
        className="flex w-full cursor-pointer items-center gap-2 py-2 text-left text-[13.5px] text-muted-foreground"
      >
        <span className="flex-1 font-medium">
          {t("signals.sieve.finished")}
        </span>
        <span>{count}</span>
        <ChevronDown
          aria-hidden
          className={cn("size-4", !open && "-rotate-90")}
        />
      </button>
      {open && (
        <ul className="m-0 list-none p-0 text-[13.5px]">
          {[...done].reverse().map((one, place) => (
            <DoneRow
              // By its own time, so a row keeps its spinner when another is
              // added; an entry from before that was kept, by its place.
              key={`${one.did}-${one.id ?? ""}-${one.at ?? String(place)}`}
              one={one}
              arrange={arrange}
            />
          ))}
          {putAway.map((one) => (
            <li
              key={one.id}
              className="flex flex-wrap items-center gap-x-3 py-1.5"
            >
              <span className="min-w-0 flex-1 break-words">
                {one.text}
                <span className="block text-[12.5px] text-muted-foreground">
                  {one.why}
                </span>
              </span>
              <span className="text-muted-foreground">
                {t("signals.sieve.putAwayMark")}
              </span>
              <RowButton
                onClick={onePress(one.id, () => arrange.move(one.id, null))}
              >
                {t("signals.sieve.putBack")}
              </RowButton>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
