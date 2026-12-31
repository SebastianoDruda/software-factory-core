// What a card says to the person beside Try it's word (page-view.ts, Told):
// only what is there is kept.

import type { Told } from "../../../page-view.ts";

const PARTS = ["gets", "advice", "change"] as const;

// The parts that hold words; null when none does.
export function toldOf(value: unknown): Told | null {
  if (typeof value !== "object" || value === null) return null;
  const given = value as Record<string, unknown>;
  const kept = PARTS.flatMap((part) => {
    const words = given[part];
    return typeof words === "string" && words.trim()
      ? [[part, words.trim()]]
      : [];
  });
  return kept.length > 0 ? (Object.fromEntries(kept) as Told) : null;
}
