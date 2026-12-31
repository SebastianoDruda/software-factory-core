// A paused card on the board: why, whether it goes on by itself, and the two
// things to do: Resume, or Back to To do. The same buttons are in its panel
// (card-controls.tsx).

import { Play, Undo2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { messageOf, post } from "@/api/client";
import type { FactoryCard } from "@/api/schemas/factory";
import { Button } from "@/components/ui/button";

import { pausedLine } from "./sign-look";
import { useStepNamer } from "./use-flow";

// What a press asks for; Resume of a card that waits ends its wait.
type Press = "resume" | "carry-on" | "back-to-todo";

export function PausedButtons({
  held,
  act,
}: Readonly<{
  // The owner paused it; else it waits and goes on by itself.
  held: boolean;
  act: (what: Press) => unknown;
}>) {
  const t = useTranslation().t;
  return (
    <>
      <Button
        size="sm"
        variant="ring"
        onClick={() => act(held ? "resume" : "carry-on")}
      >
        <Play aria-hidden />
        {t("factory.pause.resume")}
      </Button>
      <Button size="sm" variant="ghost" onClick={() => act("back-to-todo")}>
        <Undo2 aria-hidden />
        {t("factory.pause.backToTodo")}
      </Button>
    </>
  );
}

export function PausedCard({
  number,
  sign,
}: Readonly<{ number: number; sign: FactoryCard["sign"] }>) {
  const t = useTranslation().t;
  const stepName = useStepNamer();
  const [problem, setProblem] = useState<string | null>(null);
  if (sign?.state !== "paused" && sign?.state !== "held") return null;
  const act = (what: Press) => {
    setProblem(null);
    return post(`/api/work/${what}`, { number }).then(
      () => {
        post("/api/work/refresh").catch(() => undefined);
      },
      (error: unknown) => {
        setProblem(messageOf(error));
      },
    );
  };
  return (
    <>
      <span className="text-xs leading-[1.4] break-words text-muted-foreground">
        {pausedLine(sign, t, stepName)}
      </span>
      {/* One on another computer is paused and resumed there. */}
      {sign.here && (
        <span
          className="flex flex-wrap items-center gap-1 pt-0.5"
          onClick={(event) => {
            event.stopPropagation();
          }}
          onKeyDown={(event) => {
            event.stopPropagation();
          }}
        >
          <PausedButtons held={sign.state === "held"} act={act} />
        </span>
      )}
      {problem && <span className="text-xs text-destructive">{problem}</span>}
    </>
  );
}
