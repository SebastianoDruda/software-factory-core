// A question before something that changes the factory: a title, a few
// lines, and what to press instead of cancelling.

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

export type Question = {
  title: string;
  lines: string[];
  yes: string;
  // Beside the yes's words.
  icon?: ReactNode;
  // A promise back: the dialog stays, its button spinning, until it settles.
  onYes: () => unknown;
};

// Yes: what it does, then the dialog closes (once its promise settles, if
// it gave one).
function answer(question: Question | null, onClose: () => void) {
  const done = question?.onYes();
  if (done instanceof Promise) return done.finally(onClose);
  onClose();
  return undefined;
}

export function Confirm({
  question,
  onClose,
}: Readonly<{ question: Question | null; onClose: () => void }>) {
  const t = useTranslation().t;
  return (
    <Dialog
      open={question !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-[440px]">
        <DialogTitle className="min-w-0 break-words">
          {question?.title}
        </DialogTitle>
        <DialogDescription className="grid gap-1">
          {question?.lines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </DialogDescription>
        <div className="flex justify-end gap-2">
          <Button variant="ring" onClick={onClose}>
            {t("market.cancel")}
          </Button>
          <Button onClick={() => answer(question, onClose)}>
            {question?.icon}
            {question?.yes}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
