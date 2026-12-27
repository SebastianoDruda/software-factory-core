// A stuck card that asks nothing, in the Stuck popup: the sentence, Try
// again, what the programs said, and no answer box.

import { RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { DialogTitle } from "@/components/ui/dialog";
import { type Halt, haltTitle } from "@/lib/halt-words";

import { HaltBox } from "./halt-box";
import { useSend } from "./use-send";

export function StuckHalt({
  number,
  halt,
  more,
  onSent,
}: Readonly<{
  number: number;
  halt: Halt;
  // Ask Sprocket and Close card.
  more: ReactNode;
  onSent: () => void;
}>) {
  const t = useTranslation().t;
  const { sending, problem, send } = useSend(number, onSent);
  return (
    <>
      <DialogTitle className="sr-only">{haltTitle(halt, t)}</DialogTitle>
      <HaltBox
        halt={halt}
        action={
          <Button
            size="pill"
            busy={sending !== null}
            onClick={() => {
              send(t("factory.halt.answer"), null);
            }}
          >
            <RotateCcw aria-hidden />
            {t("factory.halt.tryAgain")}
          </Button>
        }
      />
      {problem && <p className="text-xs text-destructive">{problem}</p>}
      <div className="flex flex-wrap items-center justify-end gap-1">
        {more}
      </div>
    </>
  );
}
