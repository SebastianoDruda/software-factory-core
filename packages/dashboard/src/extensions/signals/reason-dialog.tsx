// "What was wrong with the plan?" and "Why not?": answers to tap and room for
// own words. Closing it keeps the plan, or the ticket.

import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { OwnWords } from "./own-words";
import { KoboldFaceOf } from "./sieve-bits";

export function ReasonDialog({
  about,
  open,
  onOpenChange,
  onReason,
}: Readonly<{
  about: "plan" | "idea";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReason: (why: string) => void;
}>) {
  const t = useTranslation().t;
  const reasons =
    about === "plan"
      ? [
          t("signals.plan.why.tooMuch"),
          t("signals.plan.why.tooLittle"),
          t("signals.plan.why.works"),
          t("signals.plan.why.looks"),
        ]
      : [
          t("signals.plan.why.notNeeded"),
          t("signals.plan.why.tooMuch"),
          t("signals.plan.why.notNow"),
        ];
  const answer = (why: string) => {
    onOpenChange(false);
    onReason(why);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[15.5px]">
            <KoboldFaceOf who="explorer" size={30} />
            {about === "plan"
              ? t("signals.plan.whatWrong")
              : t("signals.plan.whyNot")}
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-wrap gap-2">
          {reasons.map((why) => (
            <Button
              key={why}
              size="sm"
              variant="grey"
              onClick={() => {
                answer(why);
              }}
            >
              {why}
            </Button>
          ))}
        </div>
        <OwnWords label={t("signals.plan.ownWords")} onSend={answer} />
      </DialogContent>
    </Dialog>
  );
}
