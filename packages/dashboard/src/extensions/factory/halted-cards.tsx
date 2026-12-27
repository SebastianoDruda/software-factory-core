// Above the columns, beside the questions: the cards whose merge or Resolve
// stopped and ask nothing (halt-box.tsx).

import type { FactoryCard, FactoryView } from "@/api/schemas/factory";

import { MergeAgain, ResolveAgain } from "./halt-again";
import { HaltBox } from "./halt-box";
import { CardHead } from "./waiting-card";

type Halted = FactoryView["halted"][number];

export function HaltedCards({
  halted,
  columns,
}: Readonly<{ halted: Halted[]; columns: FactoryView["columns"] }>) {
  const cards = columns.flatMap((column) => column.cards);
  return halted.map((one) => (
    <article
      key={one.number}
      className="grid grid-cols-1 gap-4 rounded-xl border border-warning/40 bg-warning/[0.07] px-5 py-4"
    >
      <CardHead number={one.number} title={one.title} />
      <HaltBox
        halt={one.halt}
        mark
        action={
          <Again
            halted={one}
            card={cards.find((card) => card.number === one.number) ?? null}
          />
        }
      />
    </article>
  ));
}

function Again({
  halted,
  card,
}: Readonly<{ halted: Halted; card: FactoryCard | null }>) {
  if (halted.halt.job === "resolve")
    return <ResolveAgain number={halted.number} />;
  return card ? <MergeAgain card={card} /> : null;
}
