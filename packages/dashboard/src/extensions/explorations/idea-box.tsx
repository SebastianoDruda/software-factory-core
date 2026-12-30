// Where an idea starts: a box on the Planning page to write it in, with
// pictures or by voice. Nothing is made until something is sent or a call
// begins; then the exploration's own page opens with it.

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router";

import { messageOf, post } from "@/api/client";
import {
  PromptInput,
  PromptInputRow,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { ChatSend } from "@/components/chat-send";
import {
  PictureButton,
  PicturesToSend,
  useChatPictures,
} from "@/components/chat-pictures";
import { KoboldHead } from "@/components/kobold-face";
import { ProblemBox } from "@/components/layout/problem-box";
import { TalkButton } from "@/components/talk-button";
import { cn } from "@/lib/utils";

import { explorationPath } from "./paths";

type Made = { exploration: { id: string } };

export function IdeaBox() {
  const t = useTranslation().t;
  const [text, setText] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const pictures = useChatPictures(setProblem);
  const box = useRef<HTMLTextAreaElement>(null);
  const markFor = useSendMark();
  const { make, sending } = useMake(setProblem);
  useAskedFor(box);
  const ready = text.trim() !== "" || pictures.pictures.length > 0;

  const send = () => {
    if (ready && !sending)
      make("/api/kobble/explorations/begin", {
        once: markFor(text, pictures.pictures),
        text,
        pictures: pictures.pictures,
      });
  };
  return (
    <div className="grid gap-2">
      <PromptInput
        className={cn(pictures.dropping && "rounded-2xl ring-2 ring-ring/50")}
        onSend={send}
        onPaste={pictures.onPaste}
        onDragOver={pictures.onDragOver}
        onDragLeave={pictures.onDragLeave}
        onDrop={pictures.onDrop}
      >
        <PicturesToSend pictures={pictures} />
        <PromptInputRow
          start={<Planner />}
          end={
            <>
              <PictureButton pictures={pictures} />
              <TalkButton
                label={t("explore.talk.outLoud")}
                onTalk={() => {
                  make("/api/kobble/explorations/talk", {}, { talk: true });
                }}
              />
              <ChatSend
                busy={false}
                typed={ready && !sending}
                onStop={() => Promise.resolve()}
              />
            </>
          }
        >
          <PromptInputTextarea
            inputRef={box}
            aria-label={t("explore.box.ask")}
            placeholder={t("explore.box.ask")}
            rows={1}
            text={text}
            onText={setText}
            onSend={send}
            ready={ready}
            className="text-[15px] md:text-[15px]"
          />
        </PromptInputRow>
      </PromptInput>
      {problem && (
        <ProblemBox title={t("explore.box.notSent")} text={problem} />
      )}
    </div>
  );
}

// The page's own mark of one send, so sent twice it makes one. The same
// words and pictures as the last send keep its mark; others get a new one.
function useSendMark() {
  const last = useRef({ mark: "", text: "", pictures: [] as string[] });
  return (text: string, pictures: string[]) => {
    const same =
      last.current.text === text &&
      last.current.pictures.length === pictures.length &&
      pictures.every((one, at) => one === last.current.pictures[at]);
    if (!same) {
      const mark = crypto.getRandomValues(new Uint32Array(3)).join("-");
      last.current = { mark, text, pictures };
    }
    return last.current.mark;
  };
}

// Makes the exploration and opens its page: one at a time, and what was
// typed stays until it is made.
function useMake(onProblem: (problem: string | null) => void) {
  const [sending, setSending] = useState(false);
  const going = useRef(false);
  const navigate = useNavigate();
  const make = (path: string, body: object, state?: { talk: true }) => {
    if (going.current) return;
    going.current = true;
    setSending(true);
    onProblem(null);
    post<Made>(path, body)
      .then(({ exploration }) => {
        void navigate(explorationPath(exploration.id), { state });
      })
      .catch((error: unknown) => {
        onProblem(messageOf(error));
        going.current = false;
        setSending(false);
      });
  };
  return { make, sending };
}

// "New idea" (on Home, or through Sprocket) comes here with the cursor in
// the box.
function useAskedFor(box: React.RefObject<HTMLTextAreaElement | null>) {
  const [params, setParams] = useSearchParams();
  const asked = params.has("idea");
  useEffect(() => {
    if (!asked) return;
    box.current?.focus();
    setParams({}, { replace: true });
  }, [asked, box, setParams]);
}

// Doodle holding a small sheet with a checklist: this box is for planning.
// Lifted a little: the head is drawn low in its square, and it is the drawing
// that has to sit on the words' middle line.
function Planner() {
  return (
    <span aria-hidden className="relative -top-[3px] flex-none">
      <KoboldHead size={42} hat="beret" color="#e9a23b" />
      <svg
        viewBox="0 0 20 24"
        className="absolute -right-2 -bottom-0.5 w-[18px] rotate-[8deg]"
      >
        <rect
          x={1}
          y={1}
          width={18}
          height={22}
          rx={3}
          fill="#fff"
          stroke="#c4c9d4"
          strokeWidth={1.4}
        />
        <g
          fill="none"
          stroke="#e9a23b"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 6.5 L5.5 8 L8 5" />
          <path d="M4 12.5 L5.5 14 L8 11" />
        </g>
        <rect
          x={4}
          y={16.5}
          width={3.6}
          height={3.6}
          rx={0.8}
          fill="none"
          stroke="#9aa1b1"
          strokeWidth={1.2}
        />
        <path
          d="M10.5 6.5 H16 M10.5 12.5 H16 M10.5 18.3 H16"
          stroke="#cfd4de"
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
