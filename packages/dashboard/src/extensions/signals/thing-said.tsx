// What people said, on an opened ticket: each quote with whose words it is,
// where it came from and when.

import { useTranslation } from "react-i18next";

import type { SignalRow } from "@/api/client";
import type { SortGroup } from "@/api/schemas/signals";
import { SourceIcon } from "@/components/page-bits";
import { issueWords } from "@/lib/signals-view";

import { CaughtLine } from "./caught-line";
import { BacklogFrom } from "./sieve-bits";
import { placeOf, voiceOf, whenOf } from "./thing-groups";

export function Said({
  group,
  signals,
}: Readonly<{ group: SortGroup; signals: SignalRow[] }>) {
  const t = useTranslation().t;
  // A ticket from another computer: its signals are over there.
  if (group.signals.length === 0)
    return (
      <p className="m-0 text-[13px] text-muted-foreground">
        {t("signals.sieve.wordsElsewhere")}
      </p>
    );
  return (
    <section>
      <h3 className="m-0 py-1 text-[13.5px] font-medium">
        {t("signals.sieve.said", { count: group.signals.length })}
      </h3>
      <div className="mt-1 grid gap-2">
        {signals.map((signal) => (
          <Quote
            key={signal.id}
            signal={signal}
            fresh={group.fresh.includes(signal.id)}
          />
        ))}
        {signals.length === 0 && (
          <p className="m-0 text-[13px] text-muted-foreground">
            {t("signals.sieve.wordsElsewhere")}
          </p>
        )}
      </div>
    </section>
  );
}

function Quote({
  signal,
  fresh,
}: Readonly<{ signal: SignalRow; fresh: boolean }>) {
  const { t, i18n } = useTranslation();
  return (
    <div className="flex items-start gap-2.5 text-[13px]">
      <SourceIcon source={signal.source} size={22} />
      <p className="m-0 min-w-0 break-words">
        {issueWords(signal)?.title ?? signal.text}
        <span className="flex flex-wrap gap-x-3 text-[12px] text-muted-foreground">
          <span className="font-medium">
            {t(`signals.sieve.voice.${voiceOf(signal)}`)}
          </span>
          <span>
            {signal.issue ? (
              <BacklogFrom signal={{ ...signal, issue: signal.issue }} />
            ) : (
              placeOf(signal, t)
            )}
          </span>
          <span>{whenOf(signal, i18n.language)}</span>
          {signal.version && <span>{signal.version}</span>}
          {fresh && (
            <span className="font-medium text-blue">
              {t("signals.sieve.quoteNew")}
            </span>
          )}
        </span>
        <CaughtLine signals={[signal]} />
      </p>
    </div>
  );
}
