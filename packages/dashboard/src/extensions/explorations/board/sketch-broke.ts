// Whose mistake stopped a card or sketch. One in Kobble's part of its frame
// is Kobble's. One in a drawing's own script is that drawing's, and Doodle
// hears it, unless several drawings stop with the same error: then it is
// Kobble's too.

import { stoppedDrawing } from "../../../api/own-errors.ts";

const SEVERAL = 3;
const SILENT = "It stopped answering";

// The drawings each error stopped.
const stopped = new Map<string, Set<string>>();

export function sketchBroke({
  sketch,
  card,
  error = SILENT,
  ours = false,
}: Readonly<{
  sketch: string;
  card: boolean;
  error?: string;
  ours?: boolean;
}>): void {
  const where = card ? "card" : "sketch";
  if (ours) {
    stoppedDrawing(where, error, 1);
    return;
  }
  const same = stopped.get(error) ?? new Set<string>();
  stopped.set(error, same);
  const before = same.size;
  same.add(sketch);
  if (same.size < SEVERAL) return;
  // The third brings the two before it; each one after counts for itself.
  stoppedDrawing(where, error, before < SEVERAL ? same.size : 1);
}
