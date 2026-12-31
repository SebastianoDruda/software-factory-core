// A move on the board reaches the page as its state, not as a change to
// Signals. So while a ticket's card is held in Backlog for Kobble, its move
// reads Signals again, and the row says where it is now.

import { useEffect } from "react";

import { useStateRead } from "@/api/live";
import { readAgain } from "@/api/query";
import type { SortDone } from "@/api/schemas/signals";

export function useHeldMoves(done: readonly SortDone[]): void {
  const state = useStateRead();
  const cards = state?.mode === "factory" ? state.work?.cards : undefined;
  const where = done
    .filter((one) => one.held)
    .map((one) => {
      const card = cards?.find((here) => `#${String(here.number)}` === one.id);
      return `${one.id ?? ""} ${card?.stage ?? ""}`;
    })
    .join();
  useEffect(() => {
    if (where) void readAgain("signals");
  }, [where]);
}
