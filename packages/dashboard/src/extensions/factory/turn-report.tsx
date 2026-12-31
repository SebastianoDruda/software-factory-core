// A finished card that waits for the owner: what went through and what did
// not, in the order that matters to them, what Mimic suggests, and the same
// buttons for every card. Nothing here is an answer to an AI: Merge and Send
// back move the card.

import { GitMerge, GitPullRequest, Undo2 } from "lucide-react";
import { type ReactNode, use, useState } from "react";
import { useTranslation } from "react-i18next";

import { messageOf, post } from "@/api/client";
import { useRead } from "@/api/query";
import { cardPanelSchema, type FactoryCard } from "@/api/schemas/factory";
import { CardLine } from "@/components/card-line";
import { Button } from "@/components/ui/button";
import { FIELD_AREA } from "@/lib/field-style";
import { type Halt, haltText, haltTitle } from "@/lib/halt-words";
import { type Result, RESULT_LOOK } from "@/lib/result-look";
import { cn } from "@/lib/utils";
import { type Line, linesOf, shortSay, type Turn } from "@/lib/your-turn";

import { MergesHere } from "./card-review";
import { clashAlso } from "./clash-also";
import { ResolveAgain } from "./halt-again";
import { MimicFace } from "./mimic";
import { CloseCard } from "./stuck-close-card";
import { CardDetails, TurnWindow } from "./turn-window";
import { useMerge } from "./use-merge";

type Report = Extract<Turn, { kind: "report" }>;

export function TurnReport({
  turn,
  onClose,
  onSent,
}: Readonly<{ turn: Report; onClose: () => void; onSent: () => void }>) {
  const t = useTranslation().t;
  const { number, card, halt } = turn;
  const { data: panel } = useRead(
    `/api/kobble/factory/card?number=${String(number)}`,
    cardPanelSchema,
  );
  const merges = use(MergesHere);
  const resolves = halt?.job === "resolve" || (!merges && !!card?.conflict);
  const groups = linesOf(panel?.page ?? null, card?.proven ?? null);
  const also = clashAlso(t, card, resolves);
  return (
    <TurnWindow
      number={number}
      title={turn.title}
      headline={<CardLine text={turn.headline} />}
      about={<About card={card} />}
      onClose={onClose}
      foot={
        <Foot
          turn={turn}
          resolves={resolves}
          onClose={onClose}
          onSent={onSent}
        />
      }
    >
      {halt && <Stopped halt={halt} />}
      {groups.map(({ result, lines }) => (
        <Group key={result} result={result} lines={lines} />
      ))}
      <Suggested card={card} halt={halt} />
      {also && <p className="text-xs text-muted-foreground">{also}</p>}
    </TurnWindow>
  );
}

// What Mimic would do, and why.
function Suggested({
  card,
  halt,
}: Readonly<{ card: FactoryCard | null; halt: Halt | null }>) {
  const t = useTranslation().t;
  const advice = halt ? halt.told?.advice : card?.verdict?.advice;
  if (!advice) return null;
  return (
    <p className="flex items-start gap-3 rounded-xl border border-border bg-card px-3.5 py-3 text-[13px] leading-normal">
      <MimicFace size={26} className="flex-none" />
      <span className="min-w-0 break-words">
        <span className="font-semibold">{t("factory.turn.suggests")}</span>{" "}
        <CardLine text={advice} />
      </span>
    </p>
  );
}

// What the person gets from the card; for a word from before it was kept
// short, all it said.
function About({ card }: Readonly<{ card: FactoryCard | null }>) {
  const words =
    card?.verdict?.gets ?? (shortSay(card) ? "" : (card?.verdict?.say ?? ""));
  return words ? <CardLine text={words} /> : null;
}

// The merge that did not get through, before what Mimic saw of the card.
function Stopped({ halt }: Readonly<{ halt: Halt }>) {
  const t = useTranslation().t;
  const means =
    halt.told?.means ?? `${haltTitle(halt, t)} ${haltText(halt, t)}`;
  return (
    <Group
      result="failed"
      title={t("factory.turn.stopped")}
      lines={[{ text: t(`factory.turn.job.${halt.job}`), means }]}
    />
  );
}

// So many lines that went through are shown before "3 more".
const SHOWN = 4;

function Group({
  result,
  lines,
  title,
}: Readonly<{ result: Result; lines: Line[]; title?: string }>) {
  const t = useTranslation().t;
  const [all, setAll] = useState(false);
  const { Icon, icon } = RESULT_LOOK[result];
  const cut = result === "works" && !all && lines.length > SHOWN + 1;
  const name = title ?? t(`factory.turn.group.${result}`);
  return (
    <section aria-label={name} className="grid gap-1.5">
      <h3 className="text-xs font-semibold text-muted-foreground">{name}</h3>
      <ul className="grid gap-1.5 text-[13px] leading-normal">
        {(cut ? lines.slice(0, SHOWN) : lines).map(({ text, means }, at) => (
          <li key={`${String(at)}-${text}`} className="flex gap-2">
            <Icon aria-hidden className={cn("mt-0.5 size-4 flex-none", icon)} />
            <span className="grid min-w-0 break-words">
              <span className={means ? "font-medium" : ""}>
                <CardLine text={text} />
              </span>
              {means && (
                <span className="text-muted-foreground">
                  <CardLine text={means} />
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
      {cut && (
        <button
          type="button"
          className="w-fit pl-6 text-xs font-medium text-muted-foreground hover:text-foreground"
          onClick={() => {
            setAll(true);
          }}
        >
          {t("factory.turn.more", { count: lines.length - SHOWN })}
        </button>
      )}
    </section>
  );
}

// Details and Close card on the left, what moves the card on the right. Send
// back opens its field first, with a draft where something failed.
function Foot({
  turn,
  resolves,
  onClose,
  onSent,
}: Readonly<{
  turn: Report;
  resolves: boolean;
  onClose: () => void;
  onSent: () => void;
}>) {
  const t = useTranslation().t;
  const { number, card, halt } = turn;
  const draft = (halt ? halt.told?.change : card?.verdict?.change) ?? "";
  const back = useSendBack(number, draft, onSent);
  if (back.writing) return <SendBack back={back} />;
  return (
    <>
      <CardDetails number={number} onClose={onClose} />
      <CloseCard one={{ number }} onDone={onSent} />
      <Right>
        <Button
          variant="ring"
          onClick={() => {
            back.write(true);
          }}
        >
          <Undo2 aria-hidden />
          {t("factory.turn.back")}
        </Button>
        <Onward turn={turn} resolves={resolves} onSent={onSent} />
      </Right>
    </>
  );
}

const Right = ({ children }: Readonly<{ children: ReactNode }>) => (
  <span className="ml-auto flex flex-wrap items-center gap-2">{children}</span>
);

// Merge, or what stands in its place where Kobble does not merge itself.
function Onward({
  turn: { number, card, halt },
  resolves,
  onSent,
}: Readonly<{ turn: Report; resolves: boolean; onSent: () => void }>) {
  const t = useTranslation().t;
  const merges = use(MergesHere);
  // The window has said it all: Merge does not ask once more.
  const merge = useMerge(number, null, onSent, true);
  if (resolves) return <ResolveAgain number={number} onSent={onSent} dialog />;
  if (!merges)
    return card?.pullRequest ? (
      <Button asChild>
        <a href={card.pullRequest} target="_blank" rel="noreferrer">
          <GitPullRequest aria-hidden />
          {t("factory.turn.pullRequest")}
        </a>
      </Button>
    ) : null;
  return (
    <>
      <Button busy={merge.busy} onClick={merge.press}>
        {!merge.busy && <GitMerge aria-hidden />}
        {t(halt ? "factory.halt.mergeAgain" : "factory.panel.merge")}
      </Button>
      {merge.problem && (
        <span className="w-full text-xs text-destructive">{merge.problem}</span>
      )}
    </>
  );
}

function useSendBack(number: number, draft: string, onSent: () => void) {
  const [writing, write] = useState(false);
  const [text, setText] = useState(draft);
  const [problem, setProblem] = useState<string | null>(null);
  const send = () => {
    setProblem(null);
    return post("/api/kobble/factory/change", { number, text }).then(
      () => {
        post("/api/work/refresh").catch(() => undefined);
        onSent();
      },
      (error: unknown) => {
        setProblem(messageOf(error));
      },
    );
  };
  return { writing, write, text, setText, problem, send };
}

function SendBack({
  back,
}: Readonly<{ back: ReturnType<typeof useSendBack> }>) {
  const t = useTranslation().t;
  return (
    <div className="grid w-full gap-2">
      <label className="grid gap-1.5 text-[13px] font-medium">
        {t("factory.change.what")}
        <textarea
          value={back.text}
          onChange={(event) => {
            back.setText(event.target.value);
          }}
          rows={3}
          autoFocus
          className={cn(FIELD_AREA, "resize-none text-[13px] font-normal")}
        />
      </label>
      {back.problem && (
        <p className="text-xs text-destructive">{back.problem}</p>
      )}
      <Right>
        <Button
          variant="ring"
          onClick={() => {
            back.write(false);
          }}
        >
          {t("builder.stuck.cancel")}
        </Button>
        <Button disabled={back.text.trim() === ""} onClick={back.send}>
          <Undo2 aria-hidden />
          {t("factory.turn.back")}
        </Button>
      </Right>
    </div>
  );
}
