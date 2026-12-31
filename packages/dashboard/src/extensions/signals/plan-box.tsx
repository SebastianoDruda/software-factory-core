// Doodle's plan on an opened ticket, in a box of its own: a picture on the
// left, a few lines on the right, and what to do with it; or the ways to pick
// from (ways-box.tsx). × drops only the plan, asking why.

import { FileText, X } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";

import type { SortGroup } from "@/api/schemas/signals";
import { Button } from "@/components/ui/button";

import { BoxFoot, DoodleBox } from "./doodle-box";
import { OwnIdea } from "./own-idea";
import { PlanButtons } from "./plan-buttons";
import { PlanQuestions } from "./plan-question";
import { ReasonDialog } from "./reason-dialog";
import { sendPost } from "./send-post";
import { SketchFrame } from "./sketch-frame";
import type { ThingActing } from "./use-thing-act";
import { WaysBox } from "./ways-box";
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
  const [asking, setAsking] = useState(false);
  const { plan } = group;
  if (!plan || plan.state === "dropped") return null;
  const explore = () => acting.act("explore");
  if (plan.state !== "planned")
    return <PlanQuestions group={group} onSaid={onSaid} onExplore={explore} />;
  const drop = () => {
    setAsking(true);
  };
  const reason = (
    <ReasonDialog
      about="plan"
      open={asking}
      onOpenChange={setAsking}
      onReason={(why) =>
        sendPost("plan/drop", { group: group.id, why }, onSaid)
      }
    />
  );
  if (plan.ways)
    return (
      <>
        <WaysBox group={group} ways={plan.ways} acting={acting} onDrop={drop} />
        {reason}
      </>
    );
  return (
    <OnePlan group={group} acting={acting} onDrop={drop}>
      {reason}
    </OnePlan>
  );
}

// One plan, ready to be built.
function OnePlan({
  group,
  acting,
  onDrop,
  children,
}: Readonly<{
  group: SortGroup;
  acting: ThingActing;
  onDrop: () => void;
  children: ReactNode;
}>) {
  const t = useTranslation().t;
  const [whole, setWhole] = useState(false);
  const showWhole = () => {
    setWhole(true);
  };
  return (
    <DoodleBox
      label={t("signals.plan.title")}
      title={t("signals.plan.title")}
      right={
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label={t("signals.plan.drop")}
          onClick={onDrop}
        >
          <X aria-hidden />
        </Button>
      }
    >
      <Seen group={group} onWhole={showWhole} />
      {group.waits && (
        <p className="m-0 mt-2 text-[13px] text-muted-foreground">
          {t(`signals.plan.waits.${group.waits}`)}
        </p>
      )}
      <OwnIdea group={group} acting={acting} />
      <BoxFoot>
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
      </BoxFoot>
      <WholePlan
        group={group}
        acting={acting}
        open={whole}
        onOpenChange={setWhole}
      />
      {children}
    </DoodleBox>
  );
}
