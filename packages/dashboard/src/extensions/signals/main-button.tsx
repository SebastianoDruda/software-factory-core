// The one button of a ticket, by the way it leaves (way-out.ts): who does what
// with it, with their face. In the list it is slim, the face and one word;
// opened, it says it whole.

import { useTranslation } from "react-i18next";

import type { SortGroup } from "@/api/schemas/signals";
import { Button } from "@/components/ui/button";

import { onePress } from "./one-press";
import { KoboldFaceOf } from "./sieve-bits";
import type { Doing } from "./use-thing-act";
import { isDropped, isPlanned, wayOf } from "./way-out";

function useMainWords(group: SortGroup, doing: Doing | null) {
  const t = useTranslation().t;
  if ((wayOf(group) === "open" && !isPlanned(group)) || isDropped(group))
    return {
      route: "explore",
      who: "explorer" as const,
      words: t("signals.sieve.exploreWith"),
      short: t("signals.sieve.short.explore"),
    };
  const bug = group.type === "bug";
  let words = bug ? t("signals.sieve.fixIt") : t("signals.sieve.buildIt");
  if (group.card !== null)
    words = t("signals.sieve.addTo", { number: group.card });
  if (doing === "handoff") words = t("signals.sieve.handingOff");
  return {
    route: "handoff",
    who: "builder" as const,
    words,
    short: bug ? t("signals.sieve.short.fix") : t("signals.sieve.short.build"),
  };
}

export function MainButton({
  group,
  doing,
  disabled,
  quiet = false,
  act,
}: Readonly<{
  group: SortGroup;
  doing: Doing | null;
  disabled: boolean;
  // In a row of the list.
  quiet?: boolean;
  act: (route: string) => unknown;
}>) {
  const { route, who, words, short } = useMainWords(group, doing);
  return (
    <Button
      size="sm"
      variant={quiet ? "ghost" : "grey"}
      busy={doing === "handoff"}
      disabled={disabled}
      aria-label={quiet ? words : undefined}
      title={quiet ? words : undefined}
      className={
        quiet
          ? "flex-none px-2 text-muted-foreground hover:text-foreground"
          : "flex-none"
      }
      onClick={onePress(`main-${group.id}`, () => act(route))}
    >
      <KoboldFaceOf who={who} size={18} />
      <span className={quiet ? "max-sm:sr-only" : undefined}>
        {quiet ? short : words}
      </span>
    </Button>
  );
}
