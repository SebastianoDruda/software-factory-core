// Room to say it in one's own words, with the send arrow.

import { ArrowUp } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function OwnWords({
  label,
  onSend,
}: Readonly<{ label: string; onSend: (said: string) => void }>) {
  const t = useTranslation().t;
  const [own, setOwn] = useState("");
  return (
    <form
      className="mt-3 flex gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (!own.trim()) return;
        onSend(own.trim());
        setOwn("");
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
      >
        <ArrowUp aria-hidden />
      </Button>
    </form>
  );
}
