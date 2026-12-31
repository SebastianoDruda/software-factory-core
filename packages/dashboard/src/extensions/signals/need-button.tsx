// At a folded ticket's end: what Doodle needs from the team on it ("Pick one of
// 3"). It opens the ticket, where all of it stands.

import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";

import { KoboldFaceOf } from "./sieve-bits";
import type { needOf } from "./way-out";

export function NeedButton({
  need,
  onOpen,
}: Readonly<{
  need: NonNullable<ReturnType<typeof needOf>>;
  onOpen: () => void;
}>) {
  const t = useTranslation().t;
  let words = t("signals.plan.need.together");
  if (need.need === "pick")
    words = t("signals.plan.need.pick", { ways: need.ways });
  if (need.need === "decide")
    words = t("signals.plan.need.decide", {
      ways: need.ways,
      count: need.questions,
    });
  return (
    <Button
      size="sm"
      variant="ghost"
      className="flex-none font-normal text-muted-foreground"
      onClick={onOpen}
    >
      <KoboldFaceOf who="explorer" size={18} />
      {words}
    </Button>
  );
}
