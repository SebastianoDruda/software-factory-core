// The Card tab of a card's panel: where the card is in one plain line,
// Pause or Resume (when no agent works on it: with one, they are on the Live
// tab), what needs the owner (only an open question, answered right here), the
// pull request, what the card asks for, and the small facts that are not on
// the board card: the exploration it came from and whose factory builds it.

import { useEffect, useRef } from "react";
import {
  Bell,
  CircleCheck,
  FileText,
  FlaskConical,
  GitPullRequest,
  Hammer,
  Hand,
  ListTodo,
  type LucideIcon,
  Workflow,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import type {
  CardPanel,
  FactoryCard,
  FactoryView,
} from "@/api/schemas/factory";
import { Markdown } from "@/components/markdown";
import { cn } from "@/lib/utils";

import type { Waiting } from "./answer-text";
import { BuiltBy } from "./built-by";
import { CardControls } from "./card-controls";
import { clashAlso } from "./clash-also";
import { CutOffLine } from "./cut-off-line";
import { ResolveAgain } from "./halt-again";
import { HaltBox } from "./halt-box";
import { Heading, ICON, STEP } from "./card-history";
import { MergingLine } from "./merging-line";
import {
  openAsk,
  type Place,
  type Said,
  statusOf,
  type Where,
} from "./card-view";
import { LookingBackFound } from "./looking-back-found";
import { MimicsPage, MimicTrying } from "./mimic";
import { mimicTries } from "./trying";
import { useFlow } from "./use-flow";
import { OpenLinesContext, useOpenLines } from "./open-lines";
import { PageView } from "./page-view";
import { ProvenSign } from "./proven-sign";
import { ReviewBox } from "./review-box";
import { StageLine } from "./stage-row";
import { PullRequest } from "./pull-request";
import { AskForm } from "./waiting-card";

// The icon for where the card is: building, waiting for you, ready for
// review, done (a hand for waiting; the bell is for the Needs you part).
const WHERE: Record<Where, LucideIcon> = {
  building: Hammer,
  asking: Hand,
  review: GitPullRequest,
  done: CircleCheck,
  other: ListTodo,
};

export function CardTab({
  panel,
  card,
  place,
  waiting,
  halted,
  working,
  onSent,
}: Readonly<{
  panel: CardPanel;
  card: FactoryCard | null;
  place: Place | null;
  waiting: Waiting | null;
  // Its merge or Resolve stopped and asks nothing.
  halted: FactoryView["halted"][number] | null;
  // An agent works on it: Pause and Resume are on the Live tab.
  working: boolean;
  onSent: () => unknown;
}>) {
  const t = useTranslation().t;
  const open = openAsk(panel.said);
  const status = statusOf(
    {
      place,
      building: panel.building,
      planned: panel.plan !== null,
      said: panel.said,
      pause: panel.pause,
    },
    t,
  );
  return (
    <div className="grid grid-cols-1 gap-6">
      <Where
        panel={panel}
        card={card}
        status={status}
        working={working}
        onSent={onSent}
      />
      {open && <NeedsYou open={open} waiting={waiting} onSent={onSent} />}
      <StoppedMerge
        halted={card?.merging ? null : halted}
        card={card}
        onSent={onSent}
      />
      {card?.merging && (
        <MergingLine number={panel.number} merging={card.merging} />
      )}
      {place === "done" && (
        <ProvenSign proven={panel.proven} verdict={panel.verdict} done />
      )}
      <Outcome panel={panel} card={card} place={place} onSent={onSent} />
      {panel.about && (
        <section className="grid grid-cols-1 gap-2">
          <Heading icon={FileText}>{t("factory.panel.asksFor")}</Heading>
          <div className={STEP}>
            <Markdown text={panel.about} pictures />
          </div>
          {panel.plan && <Plan text={panel.plan} />}
        </section>
      )}
      <Facts panel={panel} card={card} />
      <PullRequest panel={panel} />
      <LookingBackFound number={panel.number} />
    </div>
  );
}

// What was built, and in Review the box on top of it: its lines still open
// can be run from the box and from each line.
function Outcome({
  panel,
  card,
  place,
  onSent,
}: Readonly<{
  panel: CardPanel;
  card: FactoryCard | null;
  place: Place | null;
  onSent: () => unknown;
}>) {
  const inReview = place === "review" && !card?.merging;
  // Mimic on its open lines, as the board tells it.
  const run = card?.openRun;
  const openLines = useOpenLines(panel.number, onSent);
  useReadAgainOn(run ? `${run.phase} ${String(run.computer)}` : "", onSent);
  return (
    <>
      {inReview && <ReviewBox panel={panel} onSent={onSent} open={openLines} />}
      <OpenLinesContext value={inReview ? { panel, actions: openLines } : null}>
        <Written panel={panel} />
      </OpenLinesContext>
    </>
  );
}

// The opened card is read again once the board tells of a change: a run
// that began, got its turn or ended puts it on the card.
function useReadAgainOn(told: string, read: () => unknown) {
  const last = useRef(told);
  useEffect(() => {
    if (last.current === told) return;
    last.current = told;
    void read();
  }, [told, read]);
}

// The open question, answered right here.
function NeedsYou({
  open,
  waiting,
  onSent,
}: Readonly<{
  open: Said;
  waiting: Waiting | null;
  onSent: () => unknown;
}>) {
  const t = useTranslation().t;
  return (
    <section
      aria-label={t("factory.panel.needsYou")}
      className="grid gap-3 rounded-xl border border-warning/40 bg-warning/[0.07] p-4"
    >
      <Heading icon={Bell}>{t("factory.panel.needsYou")}</Heading>
      {waiting ? (
        <AskForm waiting={waiting} onSent={onSent} />
      ) : (
        <div className={STEP}>
          <Markdown text={open.text} />
        </div>
      )}
    </section>
  );
}

// Its merge or Resolve stopped. Merge is in the review box below; Resolve
// is pressed here.
function StoppedMerge({
  halted,
  card,
  onSent,
}: Readonly<{
  halted: FactoryView["halted"][number] | null;
  card: FactoryCard | null;
  onSent: () => unknown;
}>) {
  const t = useTranslation().t;
  if (!halted) return null;
  return (
    <section className="rounded-xl border border-warning/40 bg-warning/[0.07] p-4">
      <HaltBox
        halt={halted.halt}
        also={clashAlso(t, card, halted.halt.job === "resolve")}
        action={
          halted.halt.job === "resolve" ? (
            <ResolveAgain number={halted.number} onSent={onSent} />
          ) : null
        }
      />
    </section>
  );
}

// Where the card is: the stage line of a card with a build sign (one an agent
// works on has it on the Live tab), the plain line, and Pause or Resume.
function Where({
  panel,
  card,
  status,
  working,
  onSent,
}: Readonly<{
  panel: CardPanel;
  card: FactoryCard | null;
  status: ReturnType<typeof statusOf>;
  working: boolean;
  onSent: () => unknown;
}>) {
  const Here = WHERE[status.where];
  const trying = mimicTries(card?.sign, useFlow());
  return (
    <>
      {!working && card?.sign && (
        <StageLine number={panel.number} sign={card.sign} line={panel.line} />
      )}
      <div className="grid gap-2.5">
        <p
          className={cn(
            STEP,
            "flex items-center gap-2 rounded-xl bg-ground px-3 py-2",
          )}
        >
          {trying ? (
            <MimicTrying size={26} />
          ) : (
            <>
              <Here aria-hidden className={ICON} />
              {status.words}
            </>
          )}
        </p>
        {!working && panel.cutOff && <CutOffLine cutOff={panel.cutOff} />}
        {!working && (
          <CardControls
            panel={panel}
            builtBy={card?.builtBy ?? null}
            onSent={onSent}
          />
        )}
      </div>
    </>
  );
}

// What is not on the board card: the exploration it was handed off from, the
// line it is built on, whose factory builds it.
function Facts({
  panel,
  card,
}: Readonly<{ panel: CardPanel; card: FactoryCard | null }>) {
  const t = useTranslation().t;
  const from = card?.from;
  const fact = "flex items-center gap-2 text-[13px] text-muted-foreground";
  if (!from && !panel.line && !card?.builtBy) return null;
  return (
    <section className="grid gap-2">
      {from && from.title !== panel.title && (
        <p className={fact}>
          <FlaskConical aria-hidden className={ICON} />
          {t("factory.card.from", { title: from.title })}
        </p>
      )}
      {panel.line && (
        <p className={fact}>
          <Workflow aria-hidden className={ICON} />
          {t("factory.panel.line", { line: panel.line })}
        </p>
      )}
      <BuiltBy by={card?.builtBy ?? null} />
    </section>
  );
}

// The agreed plan, folded away under what the card asks for.
function Plan({ text }: Readonly<{ text: string }>) {
  const t = useTranslation().t;
  return (
    <details className="grid gap-2 text-xs text-faint">
      <summary className="cursor-pointer hover:text-foreground">
        {t("factory.panel.plan")}
      </summary>
      <div className={STEP}>
        <Markdown text={text} pictures />
      </div>
    </details>
  );
}

// The card's page, under Mimic's name once it gave its word.
function Written({ panel }: Readonly<{ panel: CardPanel }>) {
  if (!panel.page) return null;
  return (
    <>
      {panel.verdict && <MimicsPage />}
      <PageView page={panel.page} />
    </>
  );
}
