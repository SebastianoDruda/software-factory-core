// Where a new signal goes, as a picture of the four ways: behind the Sieve
// button.

import { ArrowRight } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";

import { BoltName } from "./bolt-name";

const BOLT = { bolt: <BoltName /> };
const WAYS = ["known", "broken", "small", "open"] as const;

export function FourWays() {
  const t = useTranslation().t;
  return (
    <section>
      <h3 className="m-0 mb-1 text-[14px] font-semibold">
        {t("signals.ways.title")}
      </h3>
      <p className="m-0 mb-2 text-[13px] text-muted-foreground">
        {t("signals.ways.lead")}
      </p>
      <ol className="m-0 grid list-none gap-2 p-0">
        {WAYS.map((way, at) => (
          <li key={way} className="rounded-[12px] bg-wash px-3 py-2">
            <span className="flex gap-2 text-[13.5px] font-semibold">
              <span aria-hidden className="text-blue">
                {at + 1}
              </span>
              {t(`signals.ways.${way}.ask`)}
            </span>
            <span className="mt-0.5 flex flex-wrap items-center gap-1.5 pl-4 text-[13px]">
              <span className="text-muted-foreground">
                {t(`signals.ways.${way}.then`)}
              </span>
              <ArrowRight aria-hidden className="size-3.5 text-faint" />
              <span className="font-medium">
                <Trans i18nKey={`signals.ways.${way}.end`} components={BOLT} />
              </span>
            </span>
          </li>
        ))}
      </ol>
      <p className="m-0 mt-2 text-[13px] text-muted-foreground">
        {t("signals.ways.unsure")}
      </p>
    </section>
  );
}
