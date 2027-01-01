// "What was wrong with the plan?" and "Why not?": answers to tap and room for
// own words. Closing it keeps the plan, or the ticket. Own words keep it open
// until they were accepted.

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
  // Resolves to whether it was accepted.
  onReason: (why: string) => Promise<boolean>;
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
  const inOwnWords = async (why: string) => {
    const accepted = await onReason(why);
    if (accepted) onOpenChange(false);
    return accepted;
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-md"
        onInteractOutside={(event) => {
          // "OK" on the line saying why it was refused keeps the words.
          const pressed = event.target as Element;
          if (pressed.closest("[data-sonner-toaster]")) event.preventDefault();
        }}
      >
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
                onOpenChange(false);
                return onReason(why);
              }}
            >
              {why}
            </Button>
          ))}
        </div>
        <OwnWords label={t("signals.plan.ownWords")} onSend={inOwnWords} />
      </DialogContent>
    </Dialog>
  );
}
