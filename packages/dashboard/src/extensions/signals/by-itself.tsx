// Clear bugs that go to Bolt without anybody pressing: the switch in Sieve's
// panel, and the line on a ticket whose fix is being planned, or that waits
// for a person after all.

import { useTranslation } from "react-i18next";

import { messageOf, post } from "@/api/client";
import type { SortGroup, SortingView } from "@/api/schemas/signals";
import { Switch } from "@/components/ui/switch";

export function ByItselfSwitch({
  on,
  onSaid,
}: Readonly<{ on: boolean; onSaid: (said: string) => void }>) {
  const t = useTranslation().t;
  return (
    <label className="flex items-start justify-between gap-4">
      <span className="min-w-0">
        <span className="font-semibold">
          {t("signals.sieve.byItself.switch")}
        </span>
        <span className="block text-[13.5px] text-muted-foreground">
          {t("signals.sieve.byItself.means")}
        </span>
      </span>
      <Switch
        className="mt-0.5"
        checked={on}
        onCheckedChange={(next) => {
          post("/api/kobble/signals/by-itself", { on: next }).catch(
            (error: unknown) => {
              onSaid(messageOf(error));
            },
          );
        }}
      />
    </label>
  );
}

export function ByItselfLine({
  group,
  byItself,
}: Readonly<{ group: SortGroup; byItself: SortingView["byItself"] }>) {
  const t = useTranslation().t;
  if (byItself.planning === group.id)
    return (
      <span className="block text-[12.5px] font-medium text-blue">
        {t("signals.sieve.byItself.planning")}
      </span>
    );
  if (!byItself.on || !group.held) return null;
  return (
    <span className="block text-[12.5px] font-medium text-[#8a5a00]">
      {group.held.why === "asks"
        ? t("signals.sieve.byItself.asks", { question: group.held.ask })
        : t("signals.sieve.byItself.stopped")}
    </span>
  );
}
