// Room to say it in one's own words, with the send arrow. The words stay
// until they were accepted.

import { ArrowUp } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSendOnce } from "@/hooks/use-send-once";
import { withoutSent } from "@/lib/one-at-a-time";

export function OwnWords({
  label,
  onSend,
}: Readonly<{ label: string; onSend: (said: string) => Promise<boolean> }>) {
  const t = useTranslation().t;
  const [own, setOwn] = useState("");
  const [sending, once] = useSendOnce();
  return (
    <form
      className="mt-3 flex gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (!own.trim()) return;
        once(() =>
          onSend(own.trim()).then((accepted) => {
            if (accepted) setOwn((now) => withoutSent(now, own));
          }),
        );
      }}
    >
      <Input
        value={own}
        onChange={(event) => {
          setOwn(event.target.value);
        }}
        placeholder={t("signals.plan.ownWords")}
        aria-label={label}
        className="bg-panel"
      />
      <Button
        type="submit"
        size="icon"
        round
        aria-label={t("signals.plan.send")}
        disabled={sending}
      >
        <ArrowUp aria-hidden />
      </Button>
    </form>
  );
}
