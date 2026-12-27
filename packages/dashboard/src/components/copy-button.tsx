// Copies a text: its mark turns into a tick for a moment.

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";

export function CopyButton({
  text,
  label,
  words,
}: Readonly<{ text: string; label: string; words?: string }>) {
  const t = useTranslation().t;
  const [done, setDone] = useState(false);
  const copy = () => {
    // Without the clipboard (a page opened over the network) nothing is
    // ticked.
    if (!("clipboard" in navigator)) return;
    navigator.clipboard.writeText(text).then(
      () => {
        setDone(true);
        setTimeout(() => {
          setDone(false);
        }, 1600);
      },
      () => undefined,
    );
  };
  return (
    <Button
      type="button"
      variant={words ? "ring" : "ghost"}
      size={words ? "pill-sm" : "icon-sm"}
      aria-label={done ? t("docs.copied") : label}
      onClick={copy}
    >
      {done ? <Check aria-hidden /> : <Copy aria-hidden />}
      {words && (done ? t("docs.copied") : words)}
    </Button>
  );
}
