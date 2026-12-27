// Why "Try it" did not start, as the page says it: words that are a sentence
// already are said as they are (Refused); anything longer goes behind Show
// details (builder/halt-note.ts).

import type { HaltView } from "../../../halt-view.ts";
import { Refused } from "../../../refused.ts";
import { halt, haltSentence } from "../builder/halt-note.ts";
import { ScreensDidNotStart } from "../builder/screens-failed.ts";
import { Halted } from "./copy.ts";

export function whyNot(error: unknown): {
  problem: string;
  halt: HaltView | null;
} {
  if (error instanceof Refused) return { problem: error.message, halt: null };
  const why = haltOf(error);
  return { problem: haltSentence(why), halt: why };
}

function haltOf(error: unknown): HaltView {
  if (error instanceof Halted) return error.halt;
  if (error instanceof ScreensDidNotStart)
    return halt("start", "try", error.output);
  return halt(
    "error",
    "try",
    error instanceof Error ? error.message : String(error),
  );
}
