// A stuck card that asks nothing, in the same window as a question: the
// sentence, Try again, what the programs said, and no answer box.

import { RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { type Halt, haltText, haltTitle } from "@/lib/halt-words";
import type { Stuck } from "@/lib/stuck-view";

import { HaltLog } from "./halt-box";
import { CloseCard } from "./stuck-close-card";
import { StuckAsk } from "./stuck-ask";
import { CardDetails, TurnWindow } from "./turn-window";
import { useSend } from "./use-send";

export function StuckHalt({
  one,
  halt,
  onClose,
  onSent,
}: Readonly<{
  one: Stuck;
  halt: Halt;
  onClose: () => void;
  onSent: () => void;
}>) {
  const t = useTranslation().t;
  const { sending, problem, send } = useSend(one.number, onSent);
  return (
    <TurnWindow
      number={one.number}
      title={one.title}
      headline={haltTitle(halt, t)}
      about={haltText(halt, t)}
      onClose={onClose}
      foot={
        <>
          <CardDetails number={one.number} onClose={onClose} />
          <StuckAsk one={one} said="" onAsked={onClose} />
          <CloseCard one={one} onDone={onSent} />
          <Button
            className="ml-auto"
            busy={sending !== null}
            onClick={() => {
              send(t("factory.halt.answer"), null);
            }}
          >
            <RotateCcw aria-hidden />
            {t("factory.halt.tryAgain")}
          </Button>
        </>
      }
    >
      {halt.detail && <HaltLog detail={halt.detail} />}
      {problem && <p className="text-xs text-destructive">{problem}</p>}
    </TurnWindow>
  );
}
