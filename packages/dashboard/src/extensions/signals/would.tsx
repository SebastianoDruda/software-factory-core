// "What I'd do: …": Sieve's suggestion, above the Hand off of a ticket that
// can be handed off. A ticket to explore has none: there the way is open.

import { useTranslation } from "react-i18next";

import type { SortGroup } from "@/api/schemas/signals";
import { cn } from "@/lib/utils";

import { wayOf } from "./way-out";

export function Would({
  group,
  small = false,
}: Readonly<{ group: SortGroup; small?: boolean }>) {
  const t = useTranslation().t;
  if (!group.would || wayOf(group) === "open") return null;
  return (
    <span
      className={cn(
        "block break-words",
        small ? "text-[12.5px]" : "text-[13.5px]",
      )}
    >
      <b className="font-semibold">{t("signals.sieve.would")}</b> {group.would}
    </span>
  );
}
