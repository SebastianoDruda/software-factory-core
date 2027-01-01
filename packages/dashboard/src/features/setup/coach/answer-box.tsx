import { ArrowUp, Mic } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { CoachView } from "@/api/client";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { TalkButton } from "@/components/talk-button";
import { Button } from "@/components/ui/button";
import { useSendOnce } from "@/hooks/use-send-once";
import { withoutSent } from "@/lib/one-at-a-time";
import { cn } from "@/lib/utils";
import { showsVoice } from "@/lib/voice/call";
import { useVoiceCall } from "@/hooks/voice/use-voice-call";
import type { VoiceCall } from "@/lib/voice/voice-call";
import { VoiceView } from "@/components/voice/voice-view";

// What is in the box. Held by whoever shows the box, so it is still there
// when Sprocket's window is closed and opened again.
export function useAnswerDraft() {
  const [text, setText] = useState("");
  const [sending, once] = useSendOnce();
  return { text, setText, sending, once };
}

type AnswerDraft = ReturnType<typeof useAnswerDraft>;

// Where the owner answers (shadcn AI Elements' Prompt Input pattern): the
// box to type in, with Talk beside it (or, as
// a big box, below it with Send); during a call, the voice in its place.
export function Answer({
  call,
  coach,
  draft,
  onSay,
  placeholder,
  className,
  big = false,
}: Readonly<{
  call: VoiceCall;
  // Whether it is answering, and why it could not.
  coach: Pick<CoachView, "working" | "problem">;
  draft: AnswerDraft;
  // Resolves to whether it was accepted.
  onSay: (text: string) => Promise<boolean>;
  placeholder?: string;
  className?: string;
  // The first box on a page: a few lines to write in, the buttons below.
  big?: boolean;
}>) {
  const t = useTranslation().t;
  const talking = showsVoice(useVoiceCall(call));
  if (talking)
    return (
      <VoiceView
        call={call}
        coachProblem={coach.problem}
        onEnd={() => {
          call.end();
        }}
      />
    );
  return (
    <Reply
      draft={draft}
      working={coach.working}
      placeholder={placeholder ?? t("setup.coach.answer")}
      className={className}
      big={big}
      onSay={onSay}
      onTalk={() => {
        call.start();
      }}
    />
  );
}

function Reply({
  draft,
  working,
  placeholder,
  className,
  big,
  onSay,
  onTalk,
}: Readonly<{
  draft: AnswerDraft;
  working: boolean;
  placeholder: string;
  className: string | undefined;
  big: boolean;
  onSay: (text: string) => Promise<boolean>;
  onTalk: () => void;
}>) {
  const t = useTranslation().t;
  const { text, setText, sending, once } = draft;
  const send = () => {
    if (!text.trim() || working) return;
    once(() =>
      onSay(text.trim()).then((accepted) => {
        if (accepted) setText((now) => withoutSent(now, text));
      }),
    );
  };
  return (
    <PromptInput
      data-sprocket-answer
      className={cn(
        big && "[&_[data-slot=input-group]]:shadow-soft",
        className,
      )}
      onSend={send}
    >
      <PromptInputTextarea
        aria-label={t("setup.coach.answerLabel")}
        rows={big ? 3 : 2}
        text={text}
        autoFocus
        placeholder={placeholder}
        className={cn(big && "text-base")}
        onText={setText}
        onSend={send}
      />
      <PromptInputFooter className={cn(big && "justify-end")}>
        <Buttons
          canSend={!working && !sending && text.trim() !== ""}
          big={big}
          onTalk={onTalk}
        />
      </PromptInputFooter>
    </PromptInput>
  );
}

// Talk and Send: below a big box at the right; in Sprocket's window, as in
// every chat with a kobold (Talk at the left, Send at the right).
function Buttons({
  canSend,
  big,
  onTalk,
}: Readonly<{ canSend: boolean; big: boolean; onTalk: () => void }>) {
  const t = useTranslation().t;
  if (!big)
    return (
      <>
        <TalkButton onTalk={onTalk} label={t("setup.coach.talk")} />
        <Button
          type="submit"
          size="icon"
          round
          aria-label={t("setup.coach.send")}
          className="disabled:opacity-30"
          disabled={!canSend}
        >
          <ArrowUp aria-hidden className="size-4" />
        </Button>
      </>
    );
  return (
    <span className="flex items-center gap-2">
      <IconAction
        label={t("setup.coach.talk")}
        title={t("setup.coach.talkTitle")}
        onClick={onTalk}
      >
        <Mic aria-hidden />
      </IconAction>
      <Button
        type="submit"
        size="icon"
        round
        aria-label={t("setup.coach.send")}
        disabled={!canSend}
      >
        <ArrowUp aria-hidden />
      </Button>
    </span>
  );
}

// A round button with only an icon, beside the box.
function IconAction({
  label,
  title,
  onClick,
  children,
}: Readonly<{
  label: string;
  title: string;
  onClick: () => void;
  children: React.ReactNode;
}>) {
  return (
    <Button
      type="button"
      size="icon"
      round
      variant="ghost"
      aria-label={label}
      title={title}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
