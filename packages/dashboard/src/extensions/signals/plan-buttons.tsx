// The two things to do with a plan: send it to be built as it is, or change it
// with Doodle. Both wear the kobold's face, grey and transparent.

import { useTranslation } from "react-i18next";

import type { SortGroup } from "@/api/schemas/signals";
import { Button } from "@/components/ui/button";

import { KoboldFaceOf } from "./sieve-bits";
import type { ThingActing } from "./use-thing-act";

export function PlanButtons({
  group,
  acting,
}: Readonly<{ group: SortGroup; acting: ThingActing }>) {
  const t = useTranslation().t;
  const { busy, doing, act } = acting;
  return (
    <>
      <Button
        size="sm"
        variant="grey"
        busy={doing === "handoff"}
        disabled={busy}
        onClick={() => {
          act("handoff");
        }}
      >
        <KoboldFaceOf who="builder" size={18} />
        {group.type === "bug"
          ? t("signals.sieve.fixIt")
          : t("signals.sieve.buildIt")}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        disabled={busy}
        onClick={() => {
          act("explore");
        }}
      >
        <KoboldFaceOf who="explorer" size={18} />
        {t("signals.sieve.exploreWith")}
      </Button>
    </>
  );
}
