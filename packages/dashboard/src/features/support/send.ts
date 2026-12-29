// Sending something to Sprocket, from wherever in the window or the page: why
// the last send was refused is kept, and forgotten at the next one. The
// message box shows it in its line (useSprocketProblem); where no box is on
// the screen (a plan with Doodle fills the window, a voice call), it is a
// short message instead.

import { useSyncExternalStore } from "react";
import { toast } from "sonner";

import { messageOf, post } from "@/api/client";

let problem: string | null = null;
// The lines on the screen that show it.
const lines = new Set<() => void>();

export function setSprocketProblem(next: string | null): void {
  problem = next;
  for (const tell of lines) tell();
}

const follow = (tell: () => void) => {
  lines.add(tell);
  return () => {
    lines.delete(tell);
  };
};

export function useSprocketProblem(): string | null {
  return useSyncExternalStore(follow, () => problem);
}

// Whether Kobble accepted it.
export function sendToSprocket(
  path: string,
  body: unknown = {},
): Promise<boolean> {
  setSprocketProblem(null);
  return post(path, body).then(
    () => true,
    (error: unknown) => {
      setSprocketProblem(messageOf(error));
      if (lines.size === 0) toast(messageOf(error));
      return false;
    },
  );
}
