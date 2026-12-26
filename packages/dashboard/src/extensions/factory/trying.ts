// Whether Mimic is trying a card right now: its sign names the step it is
// on, and that step is the line's own "try" step. Kept apart from the
// components so it is checked on its own.

import type { BuildSign } from "../../api/schemas/build-sign.ts";
import type { FlowView } from "../../api/schemas/flow.ts";
import { stepOf, TRY_STEP } from "./step-names.ts";

export function mimicTries(
  sign: BuildSign | null | undefined,
  flow: FlowView | null | undefined,
): boolean {
  if (sign?.state !== "building" || !sign.step) return false;
  return stepOf(flow, sign.step)?.id === TRY_STEP;
}
