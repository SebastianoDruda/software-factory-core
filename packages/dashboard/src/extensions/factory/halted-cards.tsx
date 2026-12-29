// Above the columns, beside the questions: the cards whose merge or Resolve
// stopped and ask nothing (halt-box.tsx). One that clashes with main too
// says it here, in the same message with the same one button, and not on the
// card again.

import { use } from "react";
import { useTranslation } from "react-i18next";

import type { FactoryCard, FactoryView } from "@/api/schemas/factory";

import { MergesHere } from "./card-review";
import { clashAlso } from "./clash-also";
import { MergeAgain, ResolveAgain } from "./halt-again";
import { HaltBox } from "./halt-box";
import { CardHead } from "./waiting-card";

type Halted = FactoryView["halted"][number];

export function HaltedCards({
  halted,
  columns,
}: Readonly<{ halted: Halted[]; columns: FactoryView["columns"] }>) {
  const t = useTranslation().t;
  const merges = use(MergesHere);
  const cards = columns.flatMap((column) => column.cards);
  return halted.map((one) => {
    const card = cards.find((card) => card.number === one.number) ?? null;
    // Where Kobble does not merge, a clash is Resolve's: Merge is refused.
    const resolve =
      one.halt.job === "resolve" || (!merges && card?.conflict === true);
    return (
      <article
        key={one.number}
        className="grid grid-cols-1 gap-4 rounded-xl border border-warning/40 bg-warning/[0.07] px-5 py-4"
      >
        <CardHead number={one.number} title={one.title} />
        <HaltBox
          halt={one.halt}
          also={clashAlso(t, card, resolve)}
          mark
          action={<Again number={one.number} card={card} resolve={resolve} />}
        />
      </article>
    );
  });
}

function Again({
  number,
  card,
  resolve,
}: Readonly<{ number: number; card: FactoryCard | null; resolve: boolean }>) {
  if (resolve) return <ResolveAgain number={number} />;
  return card ? <MergeAgain card={card} /> : null;
}
