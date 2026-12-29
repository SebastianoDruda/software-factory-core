// Doodle's question with its answers to tap, or the Expert's: all of it in the
// Expert's box, with what it noticed, and Let Bolt decide under it.

import { Check } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ChoiceIconOf } from "@/components/ai-elements/choice-icons";
import { ChatStatus } from "@/components/ai-elements/chat";
import { Choices } from "@/components/ai-elements/choices";
import { ANSWER, NUMBER } from "@/components/ai-elements/choices-row";
import { KoboldHead } from "@/components/kobold-face";
import { Button } from "@/components/ui/button";
import { memberOf } from "@/lib/kobolds";
import { cn } from "@/lib/utils";
import { heardChoices } from "@/lib/voice/heard-choice";

import { AskHelps } from "./ask-helps";
import { type Ask, pickedWords } from "./ask-words";
import { ExpertLooking, type Looking } from "./expert/expert-looking";
import { EXPERT_BOX, ExpertAsked, NoteWords } from "./expert/expert-note";
import { FoldedLine } from "./folded-line";
import { useHeardInCall } from "./talk-call";
import { useAnswer } from "./use-answer";

type Answers = Extract<Ask, { kind: "answers" }>;

const bolt = memberOf("builder");

export function AnswersAsk({
  id,
  ask,
  working,
  looking,
  last,
}: Readonly<{
  id: string;
  ask: Answers;
  working: boolean;
  looking: Looking | null;
  last: boolean;
}>) {
  const { sent, sentOwn, problem, answer } = useAnswer(id, ask);
  const [changing, setChanging] = useState(false);
  const heard = useHeardInCall();
  const labels = ask.chips.map((chip) => chip.label);
  if (ask.answered && !changing)
    return (
      <Answered
        ask={ask}
        last={last}
        onChange={() => {
          setChanging(true);
        }}
      />
    );
  return (
    <div
      className={cn(
        "grid gap-2.5",
        // The Expert asks: all of it stands in its box.
        ask.expert && cn(EXPERT_BOX, "max-w-[464px] motion-safe:animate-rise"),
      )}
    >
      {ask.expert && <NoteWords note={ask.expert} />}
      {/* The question shows above its answers: they never stand alone. */}
      <Question ask={ask} />
      <Choices
        keys
        several={ask.several === true}
        lit={
          heard === null
            ? null
            : heardChoices(heard, labels, ask.several === true)
        }
        sent={sent}
        sentOwn={sentOwn}
        choices={ask.chips.map((chip) => ({
          label: chip.label,
          line: chip.line,
          icon: chip.icon ? <ChoiceIconOf icon={chip.icon} /> : undefined,
          recommended: chip.label === ask.recommended,
        }))}
        onAnswer={(picked, words) => {
          answer(picked, pickedWords(ask, picked, words), {
            change: changing,
            own: words,
          });
        }}
        own
      />
      {sent === null && (
        <Under
          id={id}
          ask={ask}
          looking={looking}
          answer={(picked, text, toBolt) => {
            answer(picked, text, { change: changing, toBolt });
          }}
        />
      )}
      <ExpertOn note={ask.note} looking={looking} />
      <After busy={sent !== null && !working} problem={problem} />
    </div>
  );
}

// After a tap: Doodle works on the answer before the chat says so, or why
// it was refused.
function After({
  busy,
  problem,
}: Readonly<{ busy: boolean; problem: string | null }>) {
  const t = useTranslation().t;
  return (
    <>
      {busy && <ChatStatus>{t("explore.doing.start")}</ChatStatus>}
      {problem && (
        <p role="alert" className="text-xs text-destructive">
          {problem}
        </p>
      )}
    </>
  );
}

// Under the answers: the helps under Doodle's question, or under the
// Expert's, leaving the point to Bolt.
function Under({
  id,
  ask,
  looking,
  answer,
}: Readonly<{
  id: string;
  ask: Answers;
  looking: Looking | null;
  answer: (picked: string[], text: string, toBolt?: boolean) => void;
}>) {
  const t = useTranslation().t;
  if (ask.expert)
    return ask.answered ? null : (
      <BoltDecides
        onClick={() => {
          answer([], t("expert.letBolt"), true);
        }}
      />
    );
  return (
    <AskHelps
      id={id}
      ask={ask}
      // A look that failed may be asked for again.
      asked={looking !== null || Boolean(ask.note?.what)}
      take={(label) => {
        answer([label], pickedWords(ask, [label]));
      }}
    />
  );
}

// The Expert asked under Doodle's question: looking, then what it thinks.
function ExpertOn({
  note,
  looking,
}: Readonly<{ note: Answers["note"]; looking: Looking | null }>) {
  if (looking) return <ExpertLooking looking={looking} />;
  return note ? (
    <div className={cn(EXPERT_BOX, "max-w-[440px]")}>
      <NoteWords note={note} />
    </div>
  ) : null;
}

// Not an answer, so not among them: the point goes into the plan as left to
// Bolt.
function BoltDecides({ onClick }: Readonly<{ onClick: () => void }>) {
  const t = useTranslation().t;
  return (
    <Button
      variant="ghost"
      size="sm"
      className="-mt-0.5 -ml-2 w-fit text-muted-foreground"
      onClick={onClick}
    >
      <KoboldHead size={18} hat={bolt.hat} color={bolt.color} />
      {t("expert.letBolt")}
    </Button>
  );
}

function Question({ ask }: Readonly<{ ask: Answers }>) {
  return (
    <p className="max-w-[440px] text-[14.5px] leading-[1.4] font-semibold text-foreground">
      {ask.question}
    </p>
  );
}

// Answered: the question stays readable, what was picked is green with a
// tick, their own words one more row like it, the others are gone.
function Answered({
  ask,
  last,
  onChange,
}: Readonly<{ ask: Answers; last: boolean; onChange: () => void }>) {
  const t = useTranslation().t;
  // Ways are taken off once one is picked: there is nothing to go back to.
  const toBolt = ask.answered !== undefined && "bolt" in ask.answered;
  const changes = last && !toBolt && (ask.shows?.length ?? 0) <= 1;
  const { picked, inChat } = shownAnswer(ask, t("expert.letBolt"));
  return (
    <div className="grid max-w-[440px] gap-[7px]">
      {ask.expert && <ExpertAsked note={ask.expert} />}
      <Question ask={ask} />
      {picked.map((label, at) => (
        <div
          // The same words may be a label and what they wrote.
          key={`${String(at)} ${label}`}
          className={cn(ANSWER, "border-[#b9e4da] bg-[#e3f5ee]")}
        >
          <span className={cn(NUMBER, "bg-success text-white")}>
            <Check aria-hidden className="size-3.5" />
          </span>
          <strong className="min-w-0 text-[13.5px] font-semibold break-words whitespace-pre-wrap">
            {label}
          </strong>
          {changes && !inChat && at === 0 && (
            <button
              type="button"
              className="ml-auto min-h-8 flex-none text-[13px] font-medium text-[#0b7a6d]"
              onClick={onChange}
            >
              {t("chat.ask.change")}
            </button>
          )}
        </div>
      ))}
      {(inChat || picked.length === 0) && <FoldedLine />}
    </div>
  );
}

// The rows of an answered question, and whether they answered in the chat.
function shownAnswer(ask: Answers, bolt: string) {
  const answered = ask.answered;
  if (!answered) return { picked: [], inChat: false };
  if ("bolt" in answered) return { picked: [bolt], inChat: false };
  const picked = "picked" in answered ? answered.picked : [];
  return {
    picked: answered.words ? [...picked, answered.words] : picked,
    inChat: "own" in answered,
  };
}
