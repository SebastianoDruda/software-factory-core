// A card's open question in its panel: the question in plain words and its
// answers (each with what it means, the factory's suggestion tagged); the
// owner picks one (it is sent at once) or writes their own and sends it;
// either posts it on the card as if written on GitHub. "Talk it through"
// opens the question as an exploration with the kobold. From the board it is
// answered in its window (stuck-popup.tsx).

import { SuggestedBadge, suggestedFrame } from "@/components/suggested";
import { LoaderCircle, MessagesSquare, Send } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { FIELD_AREA } from "@/lib/field-style";
import { messageOf, post } from "@/api/client";
import { joinExploration } from "@/lib/join-exploration";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Markdown } from "@/components/markdown";

import { answerText, type Waiting } from "./answer-text";

// `onSent` runs once the answer is on the card.
export function AskForm({
  waiting,
  onSent,
}: Readonly<{ waiting: Waiting; onSent?: () => unknown }>) {
  const t = useTranslation().t;
  const [own, write] = useState("");
  // Sending, and which suggested answer is on its way (none for an own one).
  const [sending, setSending] = useState<{ key: string | null } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const { ask } = waiting;
  const said = answerText(waiting, null, own);
  const send = (text: string, key: string | null) => {
    setSending({ key });
    setProblem(null);
    post("/api/work/answer", { number: waiting.number, text }).then(
      () => {
        onSent?.();
      },
      (error: unknown) => {
        setSending(null);
        setProblem(messageOf(error));
      },
    );
  };
  return (
    <div className="grid gap-4">
      <p className="flex items-start gap-2 text-[15px] leading-snug font-semibold">
        <span className="min-w-0">
          <Markdown text={ask?.question ?? waiting.text} inline />
        </span>
      </p>
      {ask && ask.answers.length > 0 && (
        <Answers
          ask={ask}
          sending={sending}
          // A suggested answer goes at once, as the answer.
          onPick={(key) => {
            send(answerText(waiting, key, ""), key);
          }}
        />
      )}
      <label className="grid gap-1.5 text-[13px]">
        <span className="text-muted-foreground">
          {t("factory.waiting.own")}
        </span>
        <textarea
          value={own}
          onChange={(event) => {
            write(event.target.value);
          }}
          rows={3}
          className={FIELD_AREA}
        />
      </label>
      {problem && <p className="text-[13px] text-destructive">{problem}</p>}
      <div className="flex flex-wrap gap-2">
        <Button
          busy={sending !== null}
          disabled={!said || sending !== null}
          onClick={() => {
            send(said, null);
          }}
        >
          {!sending && <Send aria-hidden />}
          {sending ? t("factory.waiting.sending") : t("factory.waiting.send")}
        </Button>
        <TalkItThrough waiting={waiting} onProblem={setProblem} />
      </div>
    </div>
  );
}

function TalkItThrough({
  waiting,
  onProblem,
}: Readonly<{ waiting: Waiting; onProblem: (problem: string) => void }>) {
  const t = useTranslation().t;
  return (
    <Button
      variant="ring"
      onClick={() =>
        talkItThrough(waiting).then(
          (id) => {
            if (id) joinExploration(id);
          },
          (error: unknown) => {
            onProblem(messageOf(error));
          },
        )
      }
    >
      <MessagesSquare aria-hidden className="size-4" />
      {t("factory.waiting.talk")}
    </Button>
  );
}

// The suggested answers: a click sends one at once. The picked one shows a
// spinner; the others dim and lock until the answer is on the card.
function Answers({
  ask,
  sending,
  onPick,
}: Readonly<{
  ask: NonNullable<Waiting["ask"]>;
  sending: { key: string | null } | null;
  onPick: (key: string) => void;
}>) {
  const t = useTranslation().t;
  return (
    <div
      role="group"
      aria-label={t("factory.waiting.pick")}
      aria-busy={sending !== null}
      className="grid gap-2"
    >
      <p className="text-[13px] text-muted-foreground">
        {t("factory.waiting.pick")}
      </p>
      {ask.answers.map((one) => {
        const on = sending?.key === one.key;
        return (
          <button
            key={one.key}
            type="button"
            disabled={sending !== null}
            onClick={() => {
              onPick(one.key);
            }}
            className={cn(
              "flex items-start gap-3 rounded-xl border bg-card px-3.5 py-2.5 text-left text-[13px] transition-opacity",
              on ? "border-foreground/40 bg-wash" : "border-border",
              suggestedFrame(ask.suggested === one.key && !on, !!sending),
              sending && !on && "opacity-50",
            )}
          >
            <span className="w-4 font-semibold">{one.key}</span>
            <span className="grid flex-1 gap-0.5">
              <span className="font-medium">
                <Markdown text={one.answer} inline />
                {ask.suggested === one.key && (
                  <SuggestedBadge className="ml-1.5" />
                )}
              </span>
              {one.means && (
                <span className="text-muted-foreground">
                  <Markdown text={one.means} inline />
                </span>
              )}
            </span>
            {on && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
          </button>
        );
      })}
      <p className="text-center text-xs text-faint">
        {t("factory.waiting.or")}
      </p>
    </div>
  );
}

// The question as an exploration, to talk through with the kobold in
// Sprocket's window: its id.
async function talkItThrough(waiting: Waiting): Promise<string | null> {
  const question = waiting.ask?.question ?? waiting.text;
  const made = await post<{ exploration?: { id: string } }>(
    "/api/kobble/explorations",
    {
      title: `Card #${String(waiting.number)}: ${waiting.title}`,
      problem: [question, waiting.ask?.about, waiting.url]
        .filter(Boolean)
        .join("\n\n"),
    },
  );
  return made.exploration?.id ?? null;
}
