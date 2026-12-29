// On top of an opened card in Review: Try it's word, what the person should
// decide, and the three things to do with it: Merge, Try it (the card's
// version running in a copy, try-it.tsx) and Ask for a change (its field opens
// right here). Merge asks first for a card that needs a person or is broken,
// and is left out while the card's question is open.

import {
  CircleAlert,
  CircleCheck,
  CircleQuestionMark,
  FlaskConical,
  GitMerge,
  PencilLine,
  Send,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { messageOf, post } from "@/api/client";
import type { CardPanel } from "@/api/schemas/factory";
import { Button } from "@/components/ui/button";
import { FIELD_AREA } from "@/lib/field-style";
import { cn } from "@/lib/utils";

import { openAsk } from "./card-view";
import {
  neededElsewhere,
  RunButton,
  runnable,
  TryingLine,
  type useOpenLines,
} from "./open-lines";
import { Counts } from "./proven-sign";
import { TryItStatus } from "./try-it";
import { useMerge } from "./use-merge";
import { useTryIt } from "./use-try-it";
import { askBeforeMerge, reviewSign, type Sign } from "./verdict-sign";

const LOOK = {
  look: {
    frame: "border-warning/40 bg-warning/[0.07]",
    Icon: CircleQuestionMark,
  },
  good: { frame: "border-success/40 bg-success/[0.07]", Icon: CircleCheck },
  none: { frame: "border-border bg-ground", Icon: CircleQuestionMark },
  broken: { frame: "border-type-bug/40 bg-type-bug/[0.06]", Icon: CircleAlert },
} as const;

export function ReviewBox({
  panel,
  onSent,
  open,
}: Readonly<{
  panel: CardPanel;
  onSent: () => unknown;
  open: ReturnType<typeof useOpenLines>;
}>) {
  const t = useTranslation().t;
  const { number, proven, verdict, openLines } = panel;
  const tryIt = useTryIt(number, true);
  const merge = useMerge(number, askBeforeMerge(t, proven, verdict), onSent);
  const [changing, setChanging] = useState(false);
  const sign = reviewSign(t, proven, verdict);
  const look = LOOK[sign?.tone ?? "none"];
  // While a question is open, the answer is what to do.
  const canMerge = panel.pullRequest?.canMerge === true && !openAsk(panel.said);
  const running = openLines?.run ?? null;
  return (
    <section
      aria-label={t("factory.review.title")}
      className={cn("grid gap-3 rounded-xl border p-4", look.frame)}
    >
      <Word Icon={look.Icon} sign={sign} verdict={verdict} />
      <ChecksRunning panel={panel} onStop={() => void open.stop()} />
      <div className="flex flex-wrap items-center gap-2">
        {canMerge && <MergeButton merge={merge} off={running !== null} />}
        {tryIt.view?.canRun === true && (
          <Button size="sm" variant="ring" onClick={tryIt.press}>
            <FlaskConical aria-hidden />
            {t("tryIt.button")}
          </Button>
        )}
        <RunOffer panel={panel} onRun={() => void open.run()} />
        <Button
          size="sm"
          variant="ring"
          aria-expanded={changing}
          disabled={running !== null}
          onClick={() => {
            setChanging(!changing);
          }}
        >
          <PencilLine aria-hidden />
          {t("factory.change.title")}
        </Button>
      </div>
      <NeededElsewhere panel={panel} />
      <Problem words={open.problem} />
      {merge.ask}
      <Problem words={merge.problem} />
      {changing && !running && <ChangeField number={number} onSent={onSent} />}
      <TryItStatus tryIt={tryIt} />
    </section>
  );
}

function MergeButton({
  merge,
  off,
}: Readonly<{ merge: ReturnType<typeof useMerge>; off: boolean }>) {
  const t = useTranslation().t;
  return (
    <Button size="sm" busy={merge.busy} disabled={off} onClick={merge.press}>
      <GitMerge aria-hidden />
      {t(merge.busy ? "factory.panel.merging" : "factory.panel.merge")}
    </Button>
  );
}

// Mimic at the open lines: the calm line with Stop, and why the other buttons
// are off.
function ChecksRunning({
  panel,
  onStop,
}: Readonly<{ panel: CardPanel; onStop: () => void }>) {
  const t = useTranslation().t;
  const openLines = panel.openLines;
  if (!openLines?.run) return null;
  return (
    <>
      <TryingLine run={openLines.run} kind={openLines.kind} onStop={onStop} />
      <p className="text-xs text-muted-foreground">
        {t("factory.review.open.blocked")}
      </p>
    </>
  );
}

// Run the checks, where a line is open that this computer can try and no run
// is on the card.
function RunOffer({
  panel,
  onRun,
}: Readonly<{ panel: CardPanel; onRun: () => void }>) {
  const { openLines } = panel;
  if (!openLines || openLines.run || runnable(panel).length === 0) return null;
  return <RunButton onRun={onRun} />;
}

// The kinds of computer open lines need that this one is not.
function NeededElsewhere({ panel }: Readonly<{ panel: CardPanel }>) {
  const t = useTranslation().t;
  return neededElsewhere(panel).map((kind) => (
    <p key={kind} className="text-xs text-muted-foreground">
      {t(`factory.review.open.needs.${kind}`)}
    </p>
  ));
}

function Problem({ words }: Readonly<{ words: string | null }>) {
  if (!words) return null;
  return <p className="text-[13px] text-destructive">{words}</p>;
}

// Try it's word, and with "needs you" what the person should decide.
function Word({
  Icon,
  sign,
  verdict,
}: Readonly<{
  Icon: typeof CircleCheck;
  sign: Sign | null;
  verdict: CardPanel["verdict"];
}>) {
  const t = useTranslation().t;
  return (
    <>
      <h3 className="flex items-center gap-2 text-base font-semibold">
        <Icon aria-hidden className="size-5 flex-none" />
        {sign?.words ?? t("factory.review.yours")}
      </h3>
      {sign && sign.counts.length > 0 && (
        <p className="flex flex-wrap gap-1">
          <Counts counts={sign.counts} />
        </p>
      )}
      {verdict?.say && <p className="text-[13px] break-words">{verdict.say}</p>}
    </>
  );
}

// The owner's words for a change: the card goes back to To do with them.
function ChangeField({
  number,
  onSent,
}: Readonly<{ number: number; onSent: () => unknown }>) {
  const t = useTranslation().t;
  const [text, setText] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const send = () =>
    post("/api/kobble/factory/change", { number, text }).then(
      () => {
        post("/api/work/refresh").catch(() => undefined);
        onSent();
      },
      (error: unknown) => {
        setProblem(messageOf(error));
      },
    );
  return (
    <div className="grid gap-2">
      <textarea
        aria-label={t("factory.change.what")}
        placeholder={t("factory.change.what")}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
        }}
        rows={2}
        autoFocus
        className={cn(FIELD_AREA, "resize-y bg-card text-[13px]")}
      />
      {problem && <p className="text-xs text-destructive">{problem}</p>}
      <Button
        size="sm"
        className="w-fit"
        disabled={text.trim() === ""}
        onClick={send}
      >
        <Send aria-hidden />
        {t("factory.change.send")}
      </Button>
    </div>
  );
}
