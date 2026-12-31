// How a part of the board opens a card, apart from the board's parts so any of
// them can use it.

import { createContext } from "react";

import type { Turn } from "@/lib/your-turn";

// Opens a card beside the board.
export const OpenCard = createContext<(number: number) => void>(
  () => undefined,
);

// The cards in the Your turn bar: they have no button of their own on the
// board, and a click on one opens the same window (turn-bar.tsx).
export const YourTurn = createContext<{
  turns: Turn[];
  numbers: ReadonlySet<number>;
  open: (number: number) => void;
}>({ turns: [], numbers: new Set(), open: () => undefined });
