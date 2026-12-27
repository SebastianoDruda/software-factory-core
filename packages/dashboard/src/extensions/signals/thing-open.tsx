// A ticket opened in place: its description, what Sieve would do, then one
// button that says who does what and, quietly at the right, what is rarely
// needed. What people said is folded under it. A ticket given to Bolt says
// so instead, with Take back while Bolt has not started. Without the signals
// on this computer, the words are not there: only how many there are.

import { Check, Play, Square, Undo2, X } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";
import { Link } from "react-router";

import type { SignalRow } from "@/api/client";
import type { SortGroup } from "@/api/schemas/signals";
import { Markdown } from "@/components/markdown";
import { SourceIcon } from "@/components/page-bits";
import { Button } from "@/components/ui/button";
import { issueWords } from "@/lib/signals-view";

import { CaughtLine } from "./caught-line";
import { BacklogFrom, KoboldFaceOf, PillButton } from "./sieve-bits";
import { MainButton } from "./main-button";
import { Would } from "./would";
import { placeOf, voiceOf, whenOf } from "./thing-groups";
import { TryOutResult } from "./try-out-result";
import { tryOutButton } from "./try-out-words";
import type { ThingActing } from "./use-thing-act";
import { wayOf } from "./way-out";

// What a row needs from the list it is in.
export type Around = {
  onPlaceBefore: (ticket: string) => void;
  onStep: (step: -1 | 1) => void;
};

// A ticket Bolt has now: take back, while it is still possible.
export type WithBolt = { takeBack: (() => void) | null };

export function ThingOpen({
  group,
  signals,
  acting,
  withBolt,
}: Readonly<{
  group: SortGroup;
  signals: SignalRow[];
  // The row's own (use-thing-act.ts), so one press at a time.
  acting: ThingActing;
  withBolt?: WithBolt;
}>) {
  const t = useTranslation().t;
  return (
    <div className="grid gap-3 px-4 pb-4 sm:pl-[58px]">
      <div className="text-[14px] leading-relaxed break-words">
        <Markdown text={group.detail || group.why} />
      </div>
      <Would group={group} />
      {group.ticket?.number != null && group.ticket.url && (
        <a
          href={group.ticket.url}
          target="_blank"
          rel="noreferrer"
          className="justify-self-start text-[12.5px] text-muted-foreground hover:underline"
        >
          {t("signals.sieve.board.number", { number: group.ticket.number })}
        </a>
      )}
      {group.card !== null && !withBolt && (
        <p className="m-0 text-[13px] text-muted-foreground">
          {t("signals.sieve.alreadyOn", { number: group.card })}
        </p>
      )}
      {withBolt ? (
        <Given withBolt={withBolt} />
      ) : (
        <>
          {group.type === "bug" && (
            <TryOutResult group={group} acting={acting} />
          )}
          <Proposals group={group} acting={acting} />
          <Foot group={group} acting={acting} />
        </>
      )}
      <Said group={group} signals={signals} />
    </div>
  );
}

function Given({ withBolt }: Readonly<{ withBolt: WithBolt }>) {
  const t = useTranslation().t;
  return (
    <div
      role="status"
      className="flex min-h-8 flex-wrap items-center gap-2 text-[13.5px]"
    >
      <KoboldFaceOf who="builder" size={22} />
      <span>
        <Trans
          i18nKey="signals.sieve.boltHas"
          components={{
            page: (
              <Link
                to="/factory"
                className="font-medium text-blue underline underline-offset-2"
              />
            ),
          }}
        />
      </span>
      {withBolt.takeBack && (
        <Button
          size="pill-sm"
          variant="ghost"
          className="text-muted-foreground"
          onClick={withBolt.takeBack}
        >
          <Undo2 aria-hidden />
          {t("signals.sieve.takeBack")}
        </Button>
      )}
    </div>
  );
}

function Said({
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
    <details>
      <summary className="cursor-pointer py-1 text-[13.5px] font-medium">
        {t("signals.sieve.said", { count: group.signals.length })}
      </summary>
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
    </details>
  );
}

function Proposals({
  group,
  acting,
}: Readonly<{ group: SortGroup; acting: ThingActing }>) {
  const t = useTranslation().t;
  const { busy, answer } = acting;
  return group.proposals.map((one) => (
    <div
      key={one.id}
      className="flex flex-wrap items-center gap-2.5 rounded-[12px] bg-wash px-[14px] py-2.5 text-[13.5px]"
    >
      <span className="min-w-0 flex-1">
        <b className="font-semibold">
          {t(`signals.sieve.proposal.${one.act}`, {
            title: one.title ?? "",
            count: one.signals.length,
          })}
        </b>{" "}
        <span className="text-muted-foreground">{one.why}</span>
      </span>
      <PillButton
        tone="grey"
        disabled={busy}
        onClick={() => {
          answer(one.id, true);
        }}
      >
        <Check aria-hidden className="size-3.5" />
        {t("signals.sieve.yes")}
      </PillButton>
      <PillButton
        tone="outline"
        disabled={busy}
        onClick={() => {
          answer(one.id, false);
        }}
      >
        <X aria-hidden className="size-3.5" />
        {t("signals.sieve.no")}
      </PillButton>
    </div>
  ));
}

// One main button, "Explore first" beside it, and at the right end what is
// rarely needed. On a phone the right ones stand on a line of their own.
function Foot({
  group,
  acting,
}: Readonly<{ group: SortGroup; acting: ThingActing }>) {
  const t = useTranslation().t;
  const { busy, doing, act } = acting;
  const tryOut = tryOutButton(group);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <MainButton group={group} doing={doing} disabled={busy} act={act} />
      {wayOf(group) !== "open" && (
        <Button
          size="pill-sm"
          variant="ring"
          disabled={busy}
          onClick={() => {
            act("explore");
          }}
        >
          <KoboldFaceOf who="explorer" size={18} />
          {t("signals.sieve.exploreFirst")}
        </Button>
      )}
      <span className="ml-auto flex flex-wrap items-center justify-end gap-2 max-sm:w-full">
        {tryOut && (
          <Button
            size="pill-sm"
            variant="ghost"
            className="text-muted-foreground"
            disabled={busy}
            onClick={() => {
              act(tryOut.route);
            }}
          >
            {tryOut.words === "stop" ? (
              <Square aria-hidden />
            ) : (
              <Play aria-hidden />
            )}
            {t(`signals.sieve.tryOut.${tryOut.words}`)}
          </Button>
        )}
        <Button
          size="pill-sm"
          variant="secondary"
          busy={doing === "dismiss"}
          disabled={busy}
          onClick={() => {
            act("dismiss");
          }}
        >
          <X aria-hidden />
          {t("signals.sieve.menu.dismiss")}
        </Button>
      </span>
    </div>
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
