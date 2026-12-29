// Their own idea, the last row under the answers (choices.tsx): an answer
// like the others, with a field to write in. Where several may be picked,
// writing ticks it and emptying it takes the tick off; where one is picked,
// Enter or its button sends the words as the answer.

import { Loader2, Send } from "lucide-react";
import type { RefObject } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";

import { ANSWER, RowStart, Tick } from "./choices-row";

export function OwnIdeaRow({
  field,
  text,
  onText,
  number,
  several,
  disabled,
  sending,
  onSend,
}: Readonly<{
  field: RefObject<HTMLTextAreaElement | null>;
  text: string;
  onText: (text: string) => void;
  number: number | null;
  several: boolean;
  disabled: boolean;
  sending: boolean;
  onSend: () => void;
}>) {
  const t = useTranslation().t;
  const written = text.trim() !== "";
  return (
    <div
      className={cn(
        ANSWER,
        "border-[#d5d9e4] bg-card transition-colors focus-within:border-blue hover:border-blue",
        written && "border-blue bg-[#f7f9ff]",
        disabled && !sending && "opacity-60",
      )}
    >
      <label className="flex min-w-0 flex-1 cursor-text items-center gap-[11px] self-stretch">
        {several && <Tick on={written} />}
        <RowStart number={number} icon={null} lit={null} />
        <textarea
          ref={field}
          rows={1}
          value={text}
          disabled={disabled}
          placeholder={t("chat.ask.ownIdea")}
          aria-label={t("chat.ask.ownIdea")}
          className="field-sizing-content min-w-0 flex-1 resize-none bg-transparent text-[13.5px] leading-[1.35] font-semibold break-words text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground"
          onChange={(event) => {
            onText(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") event.currentTarget.blur();
            // Shift+Enter is a new line; an input method's Enter is its own.
            if (event.key !== "Enter" || event.shiftKey) return;
            if (event.nativeEvent.isComposing) return;
            event.preventDefault();
            onSend();
          }}
        />
      </label>
      {!several && written && !sending && (
        <button
          type="button"
          aria-label={t("chat.send")}
          title={t("chat.send")}
          disabled={disabled}
          onClick={onSend}
          className="tap-target relative grid size-7 flex-none place-items-center rounded-[8px] bg-[#0a0a0a] text-white hover:bg-[#262626]"
        >
          <Send aria-hidden className="size-3.5" />
        </button>
      )}
      {sending && (
        <Loader2
          aria-hidden
          className="size-4 flex-none animate-spin text-blue"
        />
      )}
    </div>
  );
}
