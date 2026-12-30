// A double click acts on one row. Taking a ticket back, or putting one back,
// removes its row at once, and the next row's button moves up under the
// pointer: the second click would act on a ticket nobody picked. So a press on
// another row, soon after the one before and at the same spot, does nothing.
// The memory is one for all these buttons, and outlives their rows.

import type { MouseEvent } from "react";

const SOON_MS = 500;
const SAME_SPOT_PX = 10;

type Press = { row: string; time: number; x: number; y: number };

let last: Press | null = null;

export function onePress(row: string, run: () => unknown) {
  return (event: MouseEvent): unknown => {
    // From the keyboard there is no spot, and the next row's button does not
    // get the focus by itself.
    if (event.detail === 0) return run();
    const { timeStamp: time, clientX: x, clientY: y } = event;
    const stray =
      last !== null &&
      last.row !== row &&
      time - last.time < SOON_MS &&
      Math.hypot(x - last.x, y - last.y) < SAME_SPOT_PX;
    // An ignored press keeps the row that was really pressed, so a third
    // quick click is ignored too.
    last = { row: stray && last ? last.row : row, time, x, y };
    return stray ? undefined : run();
  };
}
