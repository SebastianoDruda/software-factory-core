// What a failed install means for the card: a download that did not come
// through is tried again (a pause), then said as a stop that asks nothing;
// anything else is Bolt's to fix, with all npm said.

import { downloadFailed, downloadPause } from "./halt.ts";
import { downloadHalt, haltSentence } from "./halt-note.ts";
import { installProblem } from "./install.ts";
import type { Outcome } from "./walk.ts";

// How much of npm's words are kept for the card and for Bolt.
const ALL = 30_000;

// How a report of packages that do not install begins: what is still red
// after Bolt's fix is then said as that, not as a red test.
export const INSTALL_REPORT = "Installing the packages failed (`npm ci`):";

export const installReport = (output: string): string =>
  `${INSTALL_REPORT}\n\n\`\`\`\n${installProblem(output, ALL)}\n\`\`\``;

// Null when it is no matter of the network; throws the pause while there are
// tries left.
export function installStop(
  output: string,
  thread: readonly { body: string }[],
  now: Date = new Date(),
): Outcome | null {
  const download = downloadFailed(output);
  if (!download) return null;
  const pause = downloadPause(thread, now);
  if (pause) throw pause;
  const halt = downloadHalt(
    "build",
    download.server,
    installProblem(output, ALL),
  );
  return {
    kind: "stop",
    text: haltSentence(halt),
    note: "setup-failed",
    halt,
  };
}
