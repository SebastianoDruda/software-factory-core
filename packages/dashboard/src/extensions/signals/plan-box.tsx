// Doodle's plan on an opened ticket, in a box of its own: a picture on the
// left, a few lines on the right, and what to do with it. × drops only the
// plan, asking why.

import { FileText, X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { SortGroup } from "@/api/schemas/signals";
import { Button } from "@/components/ui/button";

import { PlanButtons } from "./plan-buttons";
import { PlanQuestions } from "./plan-question";
import { ReasonDialog } from "./reason-dialog";
import { sendPost } from "./send-post";
import { KoboldFaceOf } from "./sieve-bits";
import { SketchFrame } from "./sketch-frame";
import type { ThingActing } from "./use-thing-act";
import { WholePlan } from "./plan-whole";

// The picture on the left, a few lines on the right.
function Seen({
  group,
  onWhole,
}: Readonly<{ group: SortGroup; onWhole: () => void }>) {
  const t = useTranslation().t;
  const { plan } = group;
  if (!plan) return null;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-4">
      {plan.picture && (
        <button
          type="button"
          aria-label={t("signals.plan.whole")}
          onClick={onWhole}
          className="w-full max-w-[350px] min-w-0 flex-none cursor-pointer rounded-[12px]"
        >
          <SketchFrame
            html={plan.picture}
            alt={group.title}
            className="pointer-events-none block h-[230px] w-full rounded-[12px] border border-[#ead9b6] bg-panel"
          />
        </button>
      )}
      <div className="min-w-0 flex-1 basis-52 text-[14px] leading-relaxed break-words">
        {plan.lines.map((line) => (
          <p key={line} className="m-0 mb-2">
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}

export function PlanBox({
  group,
  acting,
  onSaid,
}: Readonly<{
  group: SortGroup;
  acting: ThingActing;
  onSaid: (said: string) => void;
}>) {
  const t = useTranslation().t;
  const [whole, setWhole] = useState(false);
  const [asking, setAsking] = useState(false);
  const { plan } = group;
  if (!plan || plan.state === "dropped") return null;
  const showWhole = () => {
    setWhole(true);
  };
  const explore = () => {
    acting.act("explore");
  };
  if (plan.state !== "planned")
    return <PlanQuestions group={group} onSaid={onSaid} onExplore={explore} />;
  return (
    <section
      aria-label={t("signals.plan.title")}
      className="rounded-[16px] border border-[#f1dcb4] bg-[#fff8ec] p-4"
    >
      <div className="flex items-center gap-2.5">
        <KoboldFaceOf who="explorer" size={34} />
        <h3 className="m-0 flex-1 text-[15.5px] font-semibold">
          {t("signals.plan.title")}
        </h3>
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label={t("signals.plan.drop")}
          onClick={() => {
            setAsking(true);
          }}
        >
          <X aria-hidden />
        </Button>
      </div>
      <Seen group={group} onWhole={showWhole} />
      {group.waits && (
        <p className="m-0 mt-2 text-[13px] text-muted-foreground">
          {t(`signals.plan.waits.${group.waits}`)}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#f1dcb4] pt-3">
        <PlanButtons group={group} acting={acting} />
        <Button
          size="sm"
          variant="ghost"
          className="ml-auto"
          onClick={showWhole}
        >
          <FileText aria-hidden />
          {t("signals.plan.whole")}
        </Button>
      </div>
      <WholePlan
        group={group}
        acting={acting}
        open={whole}
        onOpenChange={setWhole}
      />
      <ReasonDialog
        about="plan"
        open={asking}
        onOpenChange={setAsking}
        onReason={(why) =>
          void sendPost("plan/drop", { group: group.id, why }, onSaid)
        }
      />
    </section>
  );
}
