// The two lists above the other tickets: what is planned and waits for a
// person, and the bugs that went to Bolt by themselves (not one whose card is
// held for Kobble), with Take back while Bolt has not started.

import type { ReactNode } from "react";
import { Trans, useTranslation } from "react-i18next";

import type { SortDone, SortingView } from "@/api/schemas/signals";
import { Button } from "@/components/ui/button";

import { BoltName } from "./bolt-name";
import { onePress } from "./one-press";
import { TypeIcon } from "./thing-type";
import type { Arrange } from "./use-arrange";

const HEADING =
  "m-0 mt-5 mb-2 flex items-center gap-2 text-[15px] font-semibold";
const BOLT = { bolt: <BoltName /> };

export function PlannedSection({
  count,
  children,
}: Readonly<{ count: number; children: ReactNode[] }>) {
  const t = useTranslation().t;
  if (children.length === 0) return null;
  return (
    <section aria-label={t("signals.plan.waiting")}>
      <h2 className={HEADING}>
        {t("signals.plan.waiting")}
        <span className="text-[13px] font-medium text-muted-foreground">
          {count}
        </span>
      </h2>
      <div className="divide-y divide-line-soft overflow-hidden rounded-[16px] border border-border">
        {children}
      </div>
    </section>
  );
}

export function WithBoltList({
  done,
  arrange,
}: Readonly<{ done: SortingView["done"]; arrange: Arrange }>) {
  const t = useTranslation().t;
  const went = done.filter(
    (one) => one.auto !== undefined && one.column !== "Done" && !one.held,
  );
  if (went.length === 0) return null;
  return (
    <section>
      <h2 className={HEADING}>
        <span>
          <Trans i18nKey="signals.auto.withBolt" components={BOLT} />
        </span>
      </h2>
      <ul
        aria-label={t("signals.auto.wentLabel")}
        className="m-0 list-none divide-y divide-line-soft overflow-hidden rounded-[16px] border border-border bg-[#f1f8f4] p-0"
      >
        {went.map((one) => (
          <Went
            key={`${one.id ?? ""}-${one.title}`}
            one={one}
            arrange={arrange}
          />
        ))}
      </ul>
    </section>
  );
}

function Went({ one, arrange }: Readonly<{ one: SortDone; arrange: Arrange }>) {
  const t = useTranslation().t;
  const at = one.takeBack ? one.at : undefined;
  return (
    <li className="flex flex-wrap items-center gap-3 px-3.5 py-2.5">
      <TypeIcon type="bug" />
      <span className="min-w-0 flex-1 basis-48">
        <span className="block text-[15px] font-medium break-words">
          {one.title}
        </span>
        <span className="block text-[13px] text-muted-foreground">
          <Trans i18nKey="signals.auto.wentByItself" components={BOLT} />
        </span>
      </span>
      {at && (
        <Button
          size="sm"
          variant="ghost"
          onClick={onePress(at, () => arrange.takeBack(at))}
        >
          {t("signals.sieve.takeBack")}
        </Button>
      )}
    </li>
  );
}
