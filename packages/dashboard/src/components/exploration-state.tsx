// How far an exploration is, in one mark and a few words: Doodle draws, it asks
// something, it is ready to be built, or Bolt has it. Shown wherever several go
// on at once: the planning window's tabs, the bar under the page and the
// ticket's row on Signals.

import type { TFunction } from "i18next";
import { Check } from "lucide-react";

import type { ExplorationRow } from "@/api/schemas/explorations";

export type ExplorationState = "drawing" | "asks" | "ready" | "sent";

// None yet: it was only just started, and Doodle begins.
export function stateOf(row: ExplorationRow | undefined): ExplorationState {
  if (!row) return "drawing";
  if (row.status === "handed-off") return "sent";
  if (row.making ?? row.busy) return "drawing";
  if (row.line === null && row.planned) return "ready";
  return "asks";
}

export const stateWords = (state: ExplorationState, t: TFunction): string =>
  t(`planningWindow.state.${state}`);

export function StateMark({ state }: Readonly<{ state: ExplorationState }>) {
  if (state === "drawing")
    return (
      <span
        aria-hidden
        className="mx-[5px] size-2 flex-none rounded-full bg-blue motion-safe:animate-breathe"
      />
    );
  if (state === "asks")
    return (
      <span
        aria-hidden
        className="grid size-[18px] flex-none place-items-center rounded-full bg-[#e9a23b] text-[11px] font-bold text-white"
      >
        ?
      </span>
    );
  return (
    <span className="grid size-[18px] flex-none place-items-center rounded-full bg-success text-white">
      <Check aria-hidden className="size-3" />
    </span>
  );
}
