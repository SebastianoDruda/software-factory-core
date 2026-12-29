// Why a kobold could not answer, in the language shown, with what to do and
// Try again: under the last message of every kobold's chat.

import { useTranslation } from "react-i18next";

import { stopWords } from "@/i18n/server-texts";

export function ChatStopped({
  problem,
  name,
  onTryAgain,
}: Readonly<{
  // As the server says it.
  problem: string;
  // Who stopped, when not the explorer.
  name?: string;
  onTryAgain: () => void;
}>) {
  const t = useTranslation().t;
  const again = t("explore.talk.tryAgain");
  const words = stopWords(problem, t, name);
  // The button says it already.
  const how = words.how === again ? "" : words.how;
  return (
    <p role="alert" className="text-xs wrap-anywhere text-destructive">
      {[words.reason, how].filter(Boolean).join(". ")}.{" "}
      <button
        type="button"
        className="font-medium underline underline-offset-2 hover:no-underline"
        onClick={onTryAgain}
      >
        {again}
      </button>
    </p>
  );
}
