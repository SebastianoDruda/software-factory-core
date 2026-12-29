// The whole plan, with its parts and graphs.

import { useTranslation } from "react-i18next";

import type { SortGroup } from "@/api/schemas/signals";
import { Markdown } from "@/components/markdown";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { PlanButtons } from "./plan-buttons";
import { SketchFrame } from "./sketch-frame";
import type { ThingActing } from "./use-thing-act";

export function WholePlan({
  group,
  acting,
  open,
  onOpenChange,
}: Readonly<{
  group: SortGroup;
  acting: ThingActing;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}>) {
  const t = useTranslation().t;
  const { plan } = group;
  if (!plan) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[720px]">
        <DialogHeader>
          <DialogDescription className="w-fit rounded-full border border-[#f1dcb4] bg-[#fff8ec] px-3 py-0.5 font-semibold text-[#8a5a00]">
            {t("signals.plan.title")}
          </DialogDescription>
          <DialogTitle className="text-[22px] leading-snug">
            {group.title}
          </DialogTitle>
        </DialogHeader>
        {plan.picture && (
          <SketchFrame
            html={plan.picture}
            alt={group.title}
            className="mx-auto h-[280px] w-full max-w-[460px] rounded-[14px] border border-border bg-panel"
          />
        )}
        {plan.parts.map((one) => (
          <section key={one.part}>
            <h3 className="m-0 mb-1 text-[16px] font-semibold">
              {t(`signals.plan.part.${one.part}`)}
            </h3>
            <div className="text-[14px] leading-relaxed break-words">
              <Markdown text={one.text} />
            </div>
          </section>
        ))}
        <DialogFooter className="sticky -bottom-6 -mx-6 -mb-6 border-t border-border bg-background px-6 py-3 sm:justify-start">
          <PlanButtons group={group} acting={acting} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
