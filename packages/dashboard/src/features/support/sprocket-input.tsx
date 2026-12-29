// The bottom of Sprocket's window: a question's feed and the input
// (shadcn AI Elements' Prompt Input pattern), as in every chat with a
// kobold: pictures pasted, dropped or chosen, and Talk, a voice call with
// Sprocket in place of the box.

import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  type ChatPictures,
  PictureButton,
  PicturesToSend,
  useChatPictures,
} from "@/components/chat-pictures";
import { useSendOnce } from "@/hooks/use-send-once";
import { TalkButton } from "@/components/talk-button";
import { VoiceView } from "@/components/voice/voice-view";
import { useVoiceCall } from "@/hooks/voice/use-voice-call";
import { showsVoice } from "@/lib/voice/call";
import { withoutSent } from "@/lib/one-at-a-time";
import { cn } from "@/lib/utils";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { ChatSend } from "@/components/chat-send";
import { Messages } from "@/components/layout/sprocket-messages";

import type { SupportView } from "@/api/schemas/support";
import type { Page } from "@/lib/routes";
import { useSupport } from "./use-support";
import { sendToSprocket, setSprocketProblem, useSprocketProblem } from "./send";

import { useCaughtErrors } from "./factory-errors";
import { useSprocketCall } from "./sprocket-call";
import { Chips, Thinking } from "./kobold-chat";
import { askMode, looksLikeFeedback, say, type Thread } from "./tell-kobold";

// A question: the support kobold's own conversation.
export function AskFeed({
  thread,
  page,
}: Readonly<{ thread: Thread; page: Page }>) {
  const support = useSupport();
  const startAsk = useTranslation().t;
  if (support && (support.messages.length > 0 || support.writing !== null))
    return <Said support={support} page={page} />;
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-end gap-2.5 px-4 pt-3 pb-2 text-[13px]">
      {thread.thinking ? (
        <Thinking />
      ) : (
        thread.lines.length > 0 && (
          <>
            <p className="self-start motion-safe:animate-rise">
              {startAsk("feedback.window.starts.startAsk.line")}
            </p>
            <Chips
              choices={startAsk("feedback.window.starts.startAsk.examples", {
                returnObjects: true,
              })}
              onPick={(text) => {
                void sendToSprocket("/api/kobble/support", { text, page });
              }}
            />
          </>
        )
      )}
    </div>
  );
}

// What the support kobold and the person said so far.
function Said({
  support,
  page,
}: Readonly<{ support: SupportView; page: Page }>) {
  const t = useTranslation().t;
  return (
    <Messages
      messages={support.messages.map((message) => ({
        mine: message.from === "you",
        text: message.text,
        pictures: message.pictures,
        waiting: message.waiting,
      }))}
      writing={support.writing}
      handOffs={{
        states: support.handOffs,
        again: (id) =>
          sendToSprocket("/api/kobble/support/hand-off-again", { id }),
      }}
      status={support.activity ?? t("support.thinking")}
      stopped={
        support.problem === null
          ? undefined
          : {
              problem: support.problem,
              onTryAgain: () => {
                void sendToSprocket("/api/kobble/support/again");
              },
            }
      }
      onSay={(text) => sendToSprocket("/api/kobble/support", { text, page })}
    />
  );
}

// What is in the box. The window holds it, so it is still there when the
// window is closed and opened again (why a send was refused is kept by
// send.ts).
export function useDraft() {
  const [text, setText] = useState("");
  const pictures = useChatPictures(setSprocketProblem);
  const [sending, once] = useSendOnce();
  return { text, setText, pictures, sending, once };
}

export type Draft = ReturnType<typeof useDraft>;

// A question to Sprocket, sent once. It stays in the box, pictures too,
// until Kobble accepted it.
function useAsk({
  page,
  where,
  thread,
  draft,
}: Readonly<{
  page: Page;
  where: string;
  thread: Thread;
  draft: Draft;
}>): (said: string) => void {
  const { text, setText, pictures, once } = draft;
  return (said) => {
    const shown = pictures.pictures;
    once(() =>
      sendToSprocket("/api/kobble/support", {
        text: said,
        page,
        ...(shown.length > 0 ? { pictures: shown } : {}),
      }).then((accepted) => {
        if (!accepted) return;
        if (thread.step !== "ask") askMode(where, false);
        setText((now) => withoutSent(now, text));
        pictures.sent(shown);
      }),
    );
  };
}

export function Input({
  page,
  thread,
  draft,
}: Readonly<{
  page: Page;
  thread: Thread;
  draft: Draft;
}>) {
  const t = useTranslation().t;
  const errors = useCaughtErrors();
  const where = t(`shell.pages.${page}`);
  const support = useSupport();
  const { text, setText, pictures, sending } = draft;
  const call = useSprocketCall(page, where, support);
  const talking = showsVoice(useVoiceCall(call));
  const ask = useAsk({ page, where, thread, draft });
  const send = () => {
    const said = text.trim();
    const shown = pictures.pictures;
    if (!said && shown.length === 0) return;
    // Pictures always go to Sprocket: a question about what they show.
    const question =
      shown.length > 0 ||
      thread.step === "ask" ||
      (thread.step === "choose" && !looksLikeFeedback(said));
    if (question) {
      ask(said);
      return;
    }
    setText("");
    setSprocketProblem(null);
    say(said, where, errors);
  };
  if (talking)
    return (
      <div className="flex-none px-4 pb-4">
        <VoiceView
          call={call}
          coachProblem={support?.problem ?? null}
          onEnd={() => {
            call.end();
          }}
        />
      </div>
    );
  return (
    <Box
      text={text}
      onText={setText}
      placeholder={t(`feedback.window.placeholders.${thread.step}`)}
      pictures={pictures}
      busy={support?.writing != null}
      sending={sending}
      onSend={send}
      onTalk={() => {
        call.start();
      }}
    />
  );
}

// The box itself: pictures above the words, then the picture button, Talk
// and Send.
function Box({
  text,
  onText,
  placeholder,
  pictures,
  busy,
  sending,
  onSend,
  onTalk,
}: Readonly<{
  text: string;
  onText: (text: string) => void;
  placeholder: string;
  pictures: ChatPictures;
  busy: boolean;
  sending: boolean;
  onSend: () => void;
  onTalk: () => void;
}>) {
  const t = useTranslation().t;
  const problem = useSprocketProblem();
  const ready = text.trim() !== "" || pictures.pictures.length > 0;
  return (
    <>
      {problem && (
        <p role="alert" className="mx-4 mb-1.5 text-xs text-destructive">
          {problem}
        </p>
      )}
      <PromptInput
        data-sprocket-answer
        className={cn(
          "mx-4 mb-4",
          pictures.dropping && "rounded-2xl ring-2 ring-ring/50",
        )}
        onSend={onSend}
        onPaste={pictures.onPaste}
        onDragOver={pictures.onDragOver}
        onDragLeave={pictures.onDragLeave}
        onDrop={pictures.onDrop}
      >
        <PicturesToSend pictures={pictures} />
        <PromptInputTextarea
          id="sprocket-input"
          autoFocus
          rows={2}
          text={text}
          placeholder={placeholder}
          onText={onText}
          onSend={onSend}
          ready={ready}
        />
        <PromptInputFooter>
          <PictureButton pictures={pictures} />
          <TalkButton onTalk={onTalk} />
          <ChatSend
            busy={busy}
            typed={ready}
            sending={sending}
            onStop={() => sendToSprocket("/api/kobble/support/stop")}
            label={t("feedback.window.sendMessage")}
          />
        </PromptInputFooter>
      </PromptInput>
    </>
  );
}
