// What a merge that did not get through says: the question, when there is a
// real one, else why it stopped (halt-note.ts).

import type { HaltView } from "../../../halt-view.ts";
import { halt } from "./halt-note.ts";
import { INSTALL_REPORT } from "./install-stop.ts";
import type { MergeJob } from "./merge-queue.ts";
import { type Note, readAsk } from "./protocol.ts";
import type { Walked } from "./walk.ts";

type Stopped = Exclude<Walked, { kind: "done" | "end" | "left" }>;

// The button a clashing card has, which carries a stopped job on: Merge, or
// Resolve where Kobble does not merge itself (conflict-box.tsx). It goes by
// that, not by the job: a Resolve can be asked for where the card has Merge.
export const clashButton = (merges: boolean) => (merges ? "Merge" : "Resolve");

// The question a merge that did not get through asks; null when it asks
// nothing.
function question(walked: Stopped, merges: boolean): string | null {
  if (walked.kind !== "stop" || walked.halt) return null;
  const asks = walked.note === "blocked" || walked.note === "question";
  return asks && readAsk(walked.text)
    ? `Nothing was merged. ${walked.text}\n\nAnswer here, then press **${clashButton(merges)}** again.`
    : null;
}

// Why it stopped, when nothing is asked.
function haltOf(
  walked: Stopped,
  job: HaltView["job"],
  timedOut: boolean,
): HaltView {
  if (walked.kind === "stop")
    return walked.halt
      ? { ...walked.halt, job }
      : halt("cant", job, walked.text);
  const { step, report } = walked;
  if (report.startsWith(INSTALL_REPORT)) return halt("install", job, report);
  // A mend ends at its fix when Bolt changed nothing, or at its quick check
  // (merge-mend.ts): the tests are what is still red.
  const tests = ["checks", "fix-checks", "quick-check"].includes(step.id);
  if (!tests) return halt("cant", job, report);
  return halt(timedOut ? "timeout" : "tests", job, report);
}

export const jobOf = (job: MergeJob): HaltView["job"] =>
  job.merge ? "merge" : "resolve";

export function stopSaid(
  walked: Stopped,
  job: MergeJob,
  timedOut: boolean,
  // Whether Kobble merges here itself.
  merges: boolean,
): { why: string } & (
  | { text: string; note: Note }
  // Nothing is asked: read once more before it is said (halt-told.ts).
  | { halt: HaltView }
) {
  const asked = question(walked, merges);
  return asked
    ? { why: "the merge stopped on a question", text: asked, note: "blocked" }
    : {
        why: "the merge stopped",
        halt: haltOf(walked, jobOf(job), timedOut),
      };
}
