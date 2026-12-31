// The window of a card that is the owner's turn: which card, how it stands,
// what is said of it, and one row of buttons at its foot, the quiet ones left
// and what moves the card right.

import { PanelRight, X } from "lucide-react";
import { type ReactNode, use } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

import { OpenCard, YourTurn } from "./open-card";

export function TurnWindow({
  number,
  title,
  headline,
  about,
  children,
  foot,
  onClose,
}: Readonly<{
  number: number;
  title: string;
  headline: ReactNode;
  about?: ReactNode;
  children?: ReactNode;
  foot: ReactNode;
  onClose: () => void;
}>) {
  const t = useTranslation().t;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-[560px]"
      >
        <div className="grid min-h-0 grid-cols-1 gap-4 overflow-y-auto p-5">
          <header className="grid grid-cols-1 gap-1">
            <div className="flex items-center gap-2">
              <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                #{number} {title}
              </p>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={t("builder.stuck.shut")}
                onClick={onClose}
                className="-my-1 -mr-1.5"
              >
                <X aria-hidden />
              </Button>
            </div>
            <DialogTitle className="text-base leading-snug font-semibold break-words">
              {headline}
            </DialogTitle>
            {about && (
              <div className="text-[13px] leading-normal break-words text-muted-foreground">
                {about}
              </div>
            )}
          </header>
          {children}
        </div>
        <footer className="flex flex-wrap items-center gap-2 border-t border-border-soft px-5 py-3">
          {foot}
        </footer>
      </DialogContent>
    </Dialog>
  );
}

// Closes the window and opens the card itself, beside the board. Home has no
// board to open it beside.
export function CardDetails({
  number,
  onClose,
}: Readonly<{ number: number; onClose: () => void }>) {
  const t = useTranslation().t;
  const open = use(OpenCard);
  if (!use(YourTurn).numbers.has(number)) return null;
  return (
    <Button
      variant="ghost"
      onClick={() => {
        onClose();
        open(number);
      }}
    >
      <PanelRight aria-hidden />
      {t("factory.turn.details")}
    </Button>
  );
}
