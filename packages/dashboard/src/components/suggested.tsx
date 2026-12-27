// The suggested answer, the same wherever there is one: a thin blue frame, a
// very light blue ground and the badge "Suggested" beside its name. Once
// another answer is picked, only the badge stays. Suggested is never the
// same as picked: picked keeps its own dark frame and tick, and nothing is
// picked or sent by itself because it is suggested.

import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";

// For an element with a border.
const FRAME = "border-blue/40 bg-blue/[0.06]";

// The frame and ground, unless the person has picked another answer.
export const suggestedFrame = (
  suggested: boolean,
  pickedAnother = false,
): string | false => suggested && !pickedAnother && FRAME;

export function SuggestedBadge({
  className,
}: Readonly<{ className?: string }>) {
  const t = useTranslation().t;
  return (
    <span
      className={cn(
        "inline-flex h-[18px] w-fit flex-none items-center rounded-full bg-blue/10 px-1.5 align-middle text-[11px] font-semibold whitespace-nowrap text-blue",
        className,
      )}
    >
      {t("words.suggested")}
    </span>
  );
}
