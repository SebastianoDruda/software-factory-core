// Interviews: raw material put in Signals (pasted text, a document, an audio
// recording, a video call). Each goes its way in the background: documents
// and text are read directly; audio and video are transcribed on this
// computer (transcribe.ts); then Sieve goes through what waits: it takes
// each thing that was said out of the text, word for word, and files it.
// The interview and what was said in it stay on this computer, like the
// signals.

import {
  removeInterviewFiles,
  saveInterviewFile,
} from "@software-factory/core";
import type { Interview, KobbleStore } from "@software-factory/core";
import { z } from "zod";

import { Refused } from "../../refused.ts";
import { mediumOf, readDocument } from "./documents.ts";
import { type Step, type Transcriber, Why } from "./transcribe.ts";

// What an interview is called: the name it was given, else its file's, else
// what it is.
const titled = (title: string, file: string | undefined): string =>
  title || file || "Pasted text";

const newInterview = (
  id: string,
  now: Date,
  title: string,
  text: string,
  kept: { name: string; medium: Interview["medium"] } | null,
): Interview => ({
  id,
  title: titled(title, kept?.name),
  at: now.toISOString(),
  medium: kept?.medium ?? "text",
  file: kept?.name ?? null,
  state: "waiting",
  text,
  problem: null,
  signals: [],
});

const NOTHING = "Put in some text, or a file.";

// A file comes as a data address: its type (maybe none) and its bytes.
const DATA = /^data:[^,]*;base64,([A-Za-z0-9+/=]*)$/;

const addedSchema = z.object({
  title: z.string().trim().max(120).default(""),
  text: z.string().trim().default(""),
  file: z
    .object({ name: z.string().trim().min(1), data: z.string() })
    .optional(),
});

export type InterviewsOptions = {
  store: () => KobbleStore;
  transcribe: Transcriber;
  // Sieve goes through what waits, this text included; why it could not,
  // or null.
  sort: () => Promise<string | null>;
  // Stop was pressed: what was not read waits for Go through them.
  stopped?: () => boolean;
  changed: () => void;
};

// What is being done with one, and since when.
export type Doing = Step & { since: string };

// An interview as the page shows it: what was said stays in the file, only
// what is being done and how many signals came of it go to the page.
export type InterviewView = Omit<Interview, "text" | "signals"> & {
  doing: Doing | null;
  signals: number;
  // This computer's system, for what to install when something is missing.
  system: "mac" | "windows" | "linux";
};

const SYSTEMS: Partial<Record<NodeJS.Platform, "mac" | "windows">> = {
  darwin: "mac",
  win32: "windows",
};
const SYSTEM = SYSTEMS[process.platform] ?? "linux";

// How much of a step must pass before the page is told again: a tenth of a
// gigabyte, a minute of the recording.
const TOLD_EVERY: Partial<Record<Step["step"], number>> = {
  downloading: 100_000_000,
  transcribing: 60,
};

const told = ({ step, done, of }: Step): string =>
  [step, Math.floor((done ?? 0) / (TOLD_EVERY[step] ?? 1)), of].join(" ");

// Left unfinished when Kobble stopped: nothing is working on it any more, and
// it says so instead of looking busy for ever.
const RESTARTED = {
  state: "failed",
  why: "restarted",
  problem:
    "Kobble started again while it was working on it. Add the recording again.",
} as const;

// Waiting or being written down with nothing working on it: left unfinished,
// and shown as failed.
const leftUnfinished = (
  { state }: Pick<Interview, "state">,
  doing: Doing | undefined,
): boolean => (state === "waiting" || state === "transcribing") && !doing;

// The next free number, above those of the ones removed too: signals still
// name the interview they were heard in, and its words are not the new one's.
function freeId(store: KobbleStore, removed: ReadonlySet<string>): string {
  const named = store.all("signals").flatMap((one) => one.interview ?? []);
  const after = [...named, ...removed].map(
    (id) => Number(id.replace("I-", "")) + 1,
  );
  const next = Number(store.nextId("interviews").replace("I-", ""));
  return `I-${String(Math.max(next, ...after)).padStart(4, "0")}`;
}

function whyFailed(error: unknown): Pick<Interview, "problem" | "why"> {
  if (error instanceof Why) return { problem: error.message, why: error.why };
  const problem =
    error instanceof Refused ? error.message : `It stopped: ${String(error)}`;
  return { problem };
}

export class Interviews {
  private readonly options: InterviewsOptions;
  // What each interview being worked on is doing right now.
  private readonly doing = new Map<string, Doing>();
  // Removed since Kobble started: a round of Sieve may still hold their ids.
  private readonly removed = new Set<string>();

  constructor(options: InterviewsOptions) {
    this.options = options;
  }

  // The interviews, the last first, with what is going on in each.
  view(): InterviewView[] {
    return this.options
      .store()
      .all("interviews")
      .reverse()
      .map(({ text: _text, signals, ...rest }) => {
        const doing = this.doing.get(rest.id);
        return {
          ...rest,
          ...(leftUnfinished(rest, doing) ? RESTARTED : {}),
          signals: signals.length,
          doing: doing ?? null,
          system: SYSTEM,
        };
      });
  }

  private say(id: string, next: Step): void {
    const before = this.doing.get(id);
    const since =
      before?.step === next.step ? before.since : new Date().toISOString();
    this.doing.set(id, { ...next, since });
    if (!before || told(before) !== told(next)) this.options.changed();
  }

  // Puts one in: pasted text, or a file. It is kept at once and worked on
  // in the background; the answer is the interview as kept.
  add(body: unknown, now: Date = new Date()): Interview {
    const asked = addedSchema.safeParse(body);
    if (!asked.success) throw new Refused(NOTHING);
    const { text, file, title } = asked.data;
    const store = this.options.store();
    const id = freeId(store, this.removed);
    const kept = file ? this.keep(store, id, file) : null;
    if (!kept && text === "") throw new Refused(NOTHING);
    const made = store.put(
      "interviews",
      newInterview(id, now, title, text, kept),
    );
    void this.work(id, kept?.path ?? null);
    return made;
  }

  // Takes a failed one away, with Kobble's copy of its file and its words.
  // The signals already taken out of it stay.
  remove(id: string): void {
    const store = this.options.store();
    const found = store.get("interviews", id);
    if (!found) throw new Refused(`There is no interview “${id}”.`);
    if (found.state !== "failed" && !leftUnfinished(found, this.doing.get(id)))
      throw new Refused("Only one that could not be read can be removed.");
    // The file first: if it cannot be deleted, the row stays to try again.
    removeInterviewFiles(store.root, id);
    store.remove("interviews", id);
    this.removed.add(id);
  }

  private keep(
    store: KobbleStore,
    id: string,
    file: { name: string; data: string },
  ) {
    const medium = mediumOf(file.name);
    if (!medium)
      throw new Refused(
        `“${file.name}” is not a recording, a video or a document Sieve can read.`,
      );
    const found = DATA.exec(file.data);
    if (!found?.[1])
      throw new Refused("The file did not arrive whole: try again.");
    const bytes = Buffer.from(found[1], "base64");
    const path = saveInterviewFile(store.root, id, file.name, bytes);
    if (!path) throw new Refused("That file's name cannot be kept: rename it.");
    return { name: file.name, medium, path };
  }

  private put(id: string, over: Partial<Interview>): Interview {
    const store = this.options.store();
    const now = store.get("interviews", id);
    if (!now) throw new Refused(`There is no interview “${id}”.`);
    const next = store.put("interviews", { ...now, ...over });
    this.options.changed();
    return next;
  }

  // What was said in it: the text as it is, a document read, or a recording
  // transcribed here.
  private async said(id: string, path: string | null): Promise<string> {
    const interview = this.options.store().get("interviews", id);
    if (!path || !interview) return interview?.text ?? "";
    if (interview.medium === "document") return await readDocument(path);
    this.put(id, { state: "transcribing" });
    return await this.options.transcribe(path, (doing) => {
      this.say(id, doing);
    });
  }

  // Through its steps; a step that fails says why on the interview.
  private async work(id: string, path: string | null): Promise<void> {
    // Said at once, so it never counts as left unfinished.
    this.say(id, { step: "opening", done: null, of: null });
    try {
      const said = await this.said(id, path);
      if (said === "")
        throw new Why("nothing-said", "There was nothing said in it to read.");
      this.say(id, { step: "reading", done: null, of: null });
      this.put(id, { state: "reading", text: said });
      await this.read(id);
    } catch (error) {
      this.put(id, { state: "failed", ...whyFailed(error) });
    } finally {
      this.doing.delete(id);
    }
  }

  // Sieve's round. One that was already going may not have seen it: one
  // more, unless somebody stopped it.
  private async read(id: string): Promise<void> {
    let problem = await this.options.sort();
    if (!problem && this.unread(id)) problem = await this.options.sort();
    if (problem && this.unread(id)) throw new Refused(problem);
  }

  private unread(id: string): boolean {
    return this.state(id) === "reading" && !this.options.stopped?.();
  }

  private state(id: string): Interview["state"] | undefined {
    return this.options.store().get("interviews", id)?.state;
  }
}
