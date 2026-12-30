// A ticket opened in place: its description and what people said, then
// Doodle's plan in a box of its own (plan-box.tsx), or one
// button that says who does what and, quietly at the right, what is rarely
// needed (Dismiss stands beside the title, thing-row.tsx). A ticket given to Bolt says
// so instead, with Take back while Bolt has not started. Without the signals
// on this computer, the words are not there: only how many there are.

import { Check, Hourglass, Play, Square, Undo2, X } from "lucide-react";
import type { MouseEvent } from "react";
import { Trans, useTranslation } from "react-i18next";
import { Link } from "react-router";

import type { SignalRow } from "@/api/client";
import type { SortGroup } from "@/api/schemas/signals";
import { Markdown } from "@/components/markdown";
import { SourceIcon } from "@/components/page-bits";
import { Button } from "@/components/ui/button";
import { issueWords } from "@/lib/signals-view";

import { BoltName } from "./bolt-name";
import { CaughtLine } from "./caught-line";
import { BacklogFrom, KoboldFaceOf } from "./sieve-bits";
import { MainButton } from "./main-button";
import { PlanBox } from "./plan-box";
import { sendPost } from "./send-post";
import { placeOf, voiceOf, whenOf } from "./thing-groups";
import { TryOutResult } from "./try-out-result";
import { tryOutButton } from "./try-out-words";
import type { ThingActing } from "./use-thing-act";
import { isDropped, isPlanned, wayOf } from "./way-out";

// What a row needs from the list it is in.
export type Around = {
  onPlaceBefore: (ticket: string) => unknown;
  onStep: (step: -1 | 1) => unknown;
};

// A ticket Bolt has now: take back, while it is still possible. `held` is
// its card ("#41") when that one waits in Backlog for Kobble instead.
export type WithBolt = {
  held: string | null;
  takeBack: ((event: MouseEvent) => unknown) | null;
};

export function ThingOpen({
  group,
  signals,
  acting,
  withBolt,
  onSaid,
}: Readonly<{
  group: SortGroup;
  signals: SignalRow[];
  // The row's own (use-thing-act.ts), so one press at a time.
  acting: ThingActing;
  withBolt?: WithBolt;
  onSaid: (said: string) => void;
}>) {
  const t = useTranslation().t;
  return (
    <div className="grid gap-3 px-4 pb-4 sm:pl-[58px]">
      <div className="text-[14px] leading-relaxed break-words">
        <Markdown text={group.detail || group.why} />
      </div>
      <Said group={group} signals={signals} />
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
          <Trans
            i18nKey="signals.sieve.alreadyOn"
            values={{ number: group.card }}
            components={{ bolt: <BoltName /> }}
          />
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
          {isPlanned(group) ? (
            <PlanBox group={group} acting={acting} onSaid={onSaid} />
          ) : (
            <Foot group={group} acting={acting} onSaid={onSaid} />
          )}
        </>
      )}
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
      {withBolt.held ? (
        <Hourglass aria-hidden className="size-4 flex-none text-faint" />
      ) : (
        <KoboldFaceOf who="builder" size={22} />
      )}
      <span className="min-w-0 flex-1 basis-60">
        <Trans
          i18nKey={
            withBolt.held ? "signals.sieve.heldOpen" : "signals.sieve.boltHas"
          }
          values={{ id: withBolt.held }}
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
          size="sm"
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
      <Button
        size="sm"
        variant="grey"
        disabled={busy}
        onClick={() => answer(one.id, true)}
      >
        <Check aria-hidden className="size-3.5" />
        {t("signals.sieve.yes")}
      </Button>
      <Button
        size="sm"
        variant="ring"
        disabled={busy}
        onClick={() => answer(one.id, false)}
      >
        <X aria-hidden className="size-3.5" />
        {t("signals.sieve.no")}
      </Button>
    </div>
  ));
}

// One main button, "Explore first" beside it (or the dropped plan to bring
// back), and at the right end what is rarely needed. On a phone the right ones
// stand on a line of their own.
function Foot({
  group,
  acting,
  onSaid,
}: Readonly<{
  group: SortGroup;
  acting: ThingActing;
  onSaid: (said: string) => void;
}>) {
  const t = useTranslation().t;
  const { busy, doing, act } = acting;
  const tryOut = tryOutButton(group);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <MainButton group={group} doing={doing} disabled={busy} act={act} />
      {isDropped(group) && (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => sendPost("plan/restore", { group: group.id }, onSaid)}
        >
          {t("signals.plan.bringBack")}
        </Button>
      )}
      {wayOf(group) !== "open" && !isDropped(group) && (
        <Button
          size="sm"
          variant="ghost"
          disabled={busy}
          onClick={() => act("explore")}
        >
          <KoboldFaceOf who="explorer" size={18} />
          {t("signals.sieve.exploreFirst")}
        </Button>
      )}
      <span className="ml-auto flex flex-wrap items-center justify-end gap-2 max-sm:w-full">
        {tryOut && (
          <Button
            size="sm"
            variant="ghost"
            className="text-muted-foreground"
            disabled={busy}
            onClick={() => act(tryOut.route)}
          >
            {tryOut.words === "stop" ? (
              <Square aria-hidden />
            ) : (
              <Play aria-hidden />
            )}
            {t(`signals.sieve.tryOut.${tryOut.words}`)}
          </Button>
        )}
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
