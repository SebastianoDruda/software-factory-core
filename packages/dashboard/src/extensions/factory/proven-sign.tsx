// Try it's word on a card as a small sign ("Works" green, "Needs you" amber,
// "Broken" red), and beside it how many lines failed, were partly tried or
// not tried. A card with neither a word nor marks shows none, and a merged
// card only what was left open (verdict-sign.ts). On a narrow card the counts
// go to the next line.

import { CircleAlert, CircleCheck, CircleQuestionMark } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { FactoryCard } from "@/api/schemas/factory";
import { cn } from "@/lib/utils";
import { RESULT_LOOK } from "@/lib/result-look";

import { doneSign, reviewSign, type Sign } from "./verdict-sign";

const LOOK = {
  good: { tint: RESULT_LOOK.works.tint, Icon: CircleCheck },
  look: { tint: RESULT_LOOK.partly.tint, Icon: CircleQuestionMark },
  broken: { tint: RESULT_LOOK.failed.tint, Icon: CircleAlert },
} as const;

const CHIP =
  "inline-flex min-h-5 w-fit items-center gap-1 rounded-md px-1.5 text-xs font-medium";

export function ProvenSign({
  proven,
  verdict,
  done = false,
  className,
}: Readonly<{
  proven: FactoryCard["proven"];
  verdict: FactoryCard["verdict"];
  // A merged card.
  done?: boolean;
  className?: string;
}>) {
  const t = useTranslation().t;
  const sign = (done ? doneSign : reviewSign)(t, proven, verdict);
  if (!sign) return null;
  const { tint, Icon } = LOOK[sign.tone];
  return (
    <span className={cn("flex min-w-0 flex-wrap gap-1", className)}>
      {sign.words !== null && (
        <span className={cn(CHIP, tint)}>
          <Icon aria-hidden className="size-3 flex-none" />
          {sign.words}
        </span>
      )}
      <Counts counts={sign.counts} />
    </span>
  );
}

// One chip for each result that is not "works".
export function Counts({ counts }: Readonly<{ counts: Sign["counts"] }>) {
  return counts.map(({ result, words }) => {
    const { tint, Icon } = RESULT_LOOK[result];
    return (
      <span key={result} className={cn(CHIP, tint)}>
        <Icon aria-hidden className="size-3 flex-none" />
        {words}
      </span>
    );
  });
}
