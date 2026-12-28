// Add a widget: each one that is off Home as a small real preview, with its
// name and a line about it.

import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import type { AddOnView } from "@/api/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { blockAbout, blockName } from "@/lib/screens";

export function AddWidget({
  off,
  blocks,
  addOns,
  open,
  onOpenChange,
  onPick,
}: Readonly<{
  // The widgets that can be added.
  off: string[];
  blocks: Record<string, ReactNode>;
  addOns: AddOnView[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (id: string) => void;
}>) {
  const t = useTranslation().t;
  const names = t("market.blocks", { returnObjects: true });
  const abouts = t("home.blockAbout", { returnObjects: true });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-[820px]">
        <DialogTitle className="flex-none px-5 pt-4 pb-3 text-[15px] font-semibold">
          {t("home.arrange.addTitle")}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {t("home.arrange.addAbout")}
        </DialogDescription>
        <div className="grid min-h-0 gap-4 overflow-y-auto border-t border-border-soft bg-ground p-4 sm:grid-cols-2">
          {off.map((id) => {
            const name = blockName(names, addOns, id);
            return (
              <div
                key={id}
                data-add={id}
                className="group relative grid min-w-0 gap-2.5 rounded-xl bg-card p-3 shadow-card transition-shadow hover:shadow-md"
              >
                <span
                  inert
                  className="block h-[136px] overflow-hidden rounded-lg bg-ground p-2"
                >
                  <span className="block w-[166%] origin-top-left scale-[0.6]">
                    {blocks[id]}
                  </span>
                </span>
                <span className="flex items-center gap-2 px-1">
                  <span className="grid min-w-0 flex-1">
                    <span className="text-[13px] font-medium">{name}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {blockAbout(abouts, addOns, id)}
                    </span>
                  </span>
                  <span className="grid size-7 flex-none place-items-center rounded-lg border border-border group-hover:bg-surface">
                    <Plus aria-hidden className="size-3.5" />
                  </span>
                </span>
                <button
                  type="button"
                  aria-label={t("home.arrange.addNamed", { name })}
                  onClick={() => {
                    onPick(id);
                  }}
                  className="absolute inset-0 rounded-xl"
                />
              </div>
            );
          })}
          {off.length === 0 && (
            <p className="py-8 text-center text-[13px] text-muted-foreground sm:col-span-2">
              {t("home.arrange.allOn")}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
