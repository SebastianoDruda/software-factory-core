// Your turn: the cards on which nothing happens until the owner acts, above
// the board, only while there is one. Each tile says how the card stands and
// since when; a tap opens what it needs. A card acted on leaves the bar at
// once, and is back only for something new.

import { ChevronRight, CircleAlert } from "lucide-react";
import { type ReactNode, use, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import type { FactoryView } from "@/api/schemas/factory";
import { CardLine } from "@/components/card-line";
import { stuckFor } from "@/lib/stuck-view";
import { type Turn, turnsOf } from "@/lib/your-turn";

import { YourTurn } from "./open-card";
import { StuckPopup } from "./stuck-popup";
import { TurnReport } from "./turn-report";

const same = (one: Turn) => `${String(one.number)} ${one.since}`;

export function WithTurns({
  view,
  children,
}: Readonly<{ view: FactoryView; children: ReactNode }>) {
  const t = useTranslation().t;
  const [acted, setActed] = useState<string[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const turns = useMemo(
    () => turnsOf(view, t).filter((one) => !acted.includes(same(one))),
    [view, t, acted],
  );
  const value = useMemo(
    () => ({
      turns,
      numbers: new Set(turns.map((one) => one.number)),
      open: setOpen,
    }),
    [turns],
  );
  const chosen = turns.find((one) => one.number === open);
  const close = () => {
    setOpen(null);
  };
  return (
    <YourTurn value={value}>
      {children}
      {chosen && (
        <TurnPopup
          key={same(chosen)}
          turn={chosen}
          onClose={close}
          onSent={() => {
            close();
            setActed((was) => [...was, same(chosen)]);
          }}
        />
      )}
    </YourTurn>
  );
}

function TurnPopup({
  turn,
  ...on
}: Readonly<{ turn: Turn; onClose: () => void; onSent: () => void }>) {
  return turn.kind === "answer" ? (
    <StuckPopup one={turn.stuck} {...on} />
  ) : (
    <TurnReport turn={turn} {...on} />
  );
}

export function TurnBar() {
  const t = useTranslation().t;
  const { turns, open } = use(YourTurn);
  if (turns.length === 0) return null;
  const now = new Date();
  const title = t("factory.turn.title");
  return (
    <section
      aria-label={title}
      className="grid gap-3 rounded-xl border border-type-bug/40 bg-type-bug/[0.06] px-4 py-3.5"
    >
      <h2 className="flex items-center gap-2 text-[13px] font-semibold text-type-bug">
        <CircleAlert aria-hidden className="size-4" />
        {title}
        <span className="tabular-nums">{turns.length}</span>
      </h2>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-2">
        {turns.map((one) => (
          <Tile
            key={one.number}
            one={one}
            now={now}
            onOpen={() => {
              open(one.number);
            }}
          />
        ))}
      </div>
    </section>
  );
}

function Tile({
  one,
  now,
  onOpen,
}: Readonly<{ one: Turn; now: Date; onOpen: () => void }>) {
  const t = useTranslation().t;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="grid min-w-0 content-between gap-1 rounded-lg border border-border bg-card px-3 py-2.5 text-left transition-shadow hover:shadow-card motion-safe:animate-rise"
    >
      <span className="flex min-w-0 items-start gap-2">
        <span className="line-clamp-2 min-w-0 flex-1 text-[13px] leading-[1.35] font-semibold break-words">
          <CardLine text={one.headline} />
        </span>
        <ChevronRight
          aria-hidden
          className="mt-0.5 size-3.5 flex-none text-muted-foreground"
        />
      </span>
      <span className="flex min-w-0 items-baseline gap-2 text-xs text-muted-foreground">
        <span className="min-w-0 flex-1 truncate">
          #{one.number} {one.title}
        </span>
        {one.since && (
          <span className="flex-none">{stuckFor(one.since, now, t)}</span>
        )}
      </span>
    </button>
  );
}
