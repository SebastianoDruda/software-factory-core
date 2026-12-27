// Under answers that are ticked, several at once (choices.tsx): what is
// ticked, "None of these" and Send.

import { Send, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import { QUIET_BUTTON, SEND_BUTTON } from "./chat-buttons";

export function SeveralFoot({
  ticked,
  disabled,
  onSend,
  onNone,
}: Readonly<{
  ticked: string[];
  disabled: boolean;
  onSend: () => void;
  onNone: ((text: string) => void) | undefined;
}>) {
  const t = useTranslation().t;
  return (
    <div className="flex items-center gap-2 py-1">
      <span className="min-w-0 flex-1 text-[12px] break-words text-faint">
        {ticked.length > 0 ? ticked.join(", ") : t("chat.ask.pickAny")}
      </span>
      {onNone && (
        <button
          type="button"
          className={QUIET_BUTTON}
          disabled={disabled}
          onClick={() => {
            onNone(t("chat.ask.none"));
          }}
        >
          <X aria-hidden />
          {t("chat.ask.none")}
        </button>
      )}
      <button
        type="button"
        className={SEND_BUTTON}
        disabled={disabled || ticked.length === 0}
        onClick={onSend}
      >
        <Send aria-hidden />
        {t("chat.ask.send", { count: ticked.length })}
      </button>
    </div>
  );
}
