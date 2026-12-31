// The two things to do with what Doodle prepared: send it to be built, or
// explore it with Doodle, each with what the team decided. Both wear the
// kobold's face, grey and transparent.

import { useTranslation } from "react-i18next";

import type { SortGroup } from "@/api/schemas/signals";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { KoboldFaceOf } from "./sieve-bits";
import type { ThingActing } from "./use-thing-act";

export type Picked = NonNullable<SortGroup["picked"]>;

export function BuildButton({
  group,
  acting,
  picked,
  label,
  className,
}: Readonly<{
  group: SortGroup;
  acting: ThingActing;
  picked?: Picked;
  // Which of several it builds, for who cannot see where it stands.
  label?: string;
  className?: string;
}>) {
  const t = useTranslation().t;
  const { busy, doing, act } = acting;
  const words =
    group.type === "bug"
      ? t("signals.sieve.fixIt")
      : t("signals.sieve.buildIt");
  return (
    <Button
      size="sm"
      variant="grey"
      busy={doing === "handoff"}
      disabled={busy}
      aria-label={label ? `${words}: ${label}` : undefined}
      className={cn(className)}
      onClick={() => act("handoff", picked ? { picked } : {})}
    >
      <KoboldFaceOf who="builder" size={18} />
      {words}
    </Button>
  );
}

export function ExploreButton({
  acting,
  picked,
}: Readonly<{ acting: ThingActing; picked?: Picked }>) {
  const t = useTranslation().t;
  return (
    <Button
      size="sm"
      variant="ghost"
      disabled={acting.busy}
      onClick={() => acting.act("explore", picked ? { picked } : {})}
    >
      <KoboldFaceOf who="explorer" size={18} />
      {t("signals.sieve.exploreWith")}
    </Button>
  );
}

export function PlanButtons({
  group,
  acting,
}: Readonly<{ group: SortGroup; acting: ThingActing }>) {
  return (
    <>
      <BuildButton group={group} acting={acting} />
      <ExploreButton acting={acting} />
    </>
  );
}
