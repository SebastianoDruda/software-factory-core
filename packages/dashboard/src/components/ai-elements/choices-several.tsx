// Under answers that are ticked, several at once (choices.tsx): what is
// ticked, their own idea with it, and Send.

import { Send } from "lucide-react";
import { useTranslation } from "react-i18next";

import { SEND_BUTTON } from "./chat-buttons";

export function SeveralFoot({
  ticked,
  own,
  disabled,
  onSend,
}: Readonly<{
  ticked: string[];
  // Whether they wrote their own idea, which goes with the ticked ones.
  own: boolean;
  disabled: boolean;
  onSend: () => void;
}>) {
  const t = useTranslation().t;
  const all = own ? [...ticked, t("chat.ask.ownIdeaName")] : ticked;
  return (
    <div className="flex items-center gap-2 py-1">
      <span className="min-w-0 flex-1 text-[12px] break-words text-faint">
        {all.length > 0 ? all.join(", ") : t("chat.ask.pickAny")}
      </span>
      <button
        type="button"
        className={SEND_BUTTON}
        disabled={disabled || all.length === 0}
        onClick={onSend}
      >
        <Send aria-hidden />
        {t("chat.ask.send", { count: all.length })}
      </button>
    </div>
  );
}
