// Something handed to Bolt, as one small card in a chat (the action card's
// look, with Bolt's face) that changes in place: on its way, then what came
// of it, with Open to the card or Try again. A plan handed off shows it in
// the exploration's chat, a signal Sprocket handed on under its answer.

import type { TFunction } from "i18next";
import { ArrowRight, RotateCw } from "lucide-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

import { KoboldHead } from "@/components/kobold-face";
import { Button } from "@/components/ui/button";
import { handOffProblem } from "@/i18n/server-texts";
import { KOBOLDS } from "@/lib/kobolds";
import { cardPath } from "@/lib/routes";

import type { HandOffState } from "../../../../core/src/kobble/hand-off-state.ts";

const BOLT = KOBOLDS.find((one) => one.id === "builder");

// The card's two lines: its title and what there is to know.
function words(
  handOff: HandOffState,
  safe: "plan" | "signal",
  t: TFunction,
): [string, string] {
  const number = handOff.card ?? 0;
  switch (handOff.state) {
    case "sending":
      return [
        t("support.handOffCard.sendingTitle"),
        t("support.handOffCard.sending"),
      ];
    case "question":
      return [t("support.handOffCard.questionTitle"), handOff.question ?? ""];
    case "planned":
      return [
        t("support.handOffCard.doneTitle"),
        t("support.handOffCard.planned", { number }),
      ];
    case "failed": {
      const why = handOffProblem(handOff.why ?? "", t)
        .trim()
        .replace(/\.$/, "");
      const kept =
        safe === "plan"
          ? t("support.handOffCard.planSafe")
          : t("support.handOffCard.signalSafe");
      return [
        t("support.handOffCard.failedTitle"),
        why ? `${why}. ${kept}` : kept,
      ];
    }
    default:
      return [
        t("support.handOffCard.doneTitle"),
        doneWords(handOff, number, t),
      ];
  }
}

function doneWords(handOff: HandOffState, number: number, t: TFunction) {
  if (handOff.building) return t("support.handOffCard.building", { number });
  if (handOff.parts)
    return t("support.handOffCard.doneParts", {
      number,
      count: handOff.parts,
    });
  return t("support.handOffCard.done", { number });
}

export function HandOffCard({
  handOff,
  safe = "plan",
  detail,
  onTryAgain,
}: Readonly<{
  handOff: HandOffState;
  // What is still there when it fails.
  safe?: "plan" | "signal";
  // Which one it is, when the chat holds several.
  detail?: string;
  // None where it cannot be tried again. A promise back keeps the button
  // busy until it settles.
  onTryAgain?: () => Promise<unknown>;
}>) {
  const t = useTranslation().t;
  const [title, text] = words(handOff, safe, t);
  const { state, card } = handOff;
  const opens = state !== "sending" && state !== "failed" && card;
  return (
    <figure
      role="status"
      data-hand-off={state}
      className="flex w-full items-center gap-2.5 rounded-2xl border border-border-soft bg-muted px-3 py-2.5 shadow-card motion-safe:animate-rise"
    >
      <span className="flex-none">
        <KoboldHead size={30} hat={BOLT?.hat} color={BOLT?.color} />
      </span>
      <div className="min-w-0 flex-1 text-[12.5px]">
        <p className="font-medium">{title}</p>
        <p className="break-words text-muted-foreground">{text}</p>
        {detail && <p className="truncate text-faint">{detail}</p>}
      </div>
      {opens ? (
        <Button size="sm" variant="ring" asChild>
          <Link to={cardPath(card)}>
            <ArrowRight aria-hidden className="size-3.5" />
            {t("support.handOffCard.open")}
          </Link>
        </Button>
      ) : null}
      {state === "failed" && onTryAgain && (
        <Button size="sm" variant="ring" onClick={onTryAgain}>
          <RotateCw aria-hidden />
          {t("support.handOffCard.tryAgain")}
        </Button>
      )}
    </figure>
  );
}
