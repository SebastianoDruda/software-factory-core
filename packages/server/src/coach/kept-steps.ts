// The steps a coach takes between its words (a tool, reading the code),
// kept in its words where they happened, so the person sees what it did
// while it talked. A step is a comment (STEP_MARK): the page shows it as a
// small line of its own, in the person's language, from its name; Markdown
// shows nothing of it anywhere else. Reading and searching is one step,
// "read"; changing a file is "edit" and a command "run" (Doodle building a
// prototype), and writing the shared memory or a design page is "memory"; the
// same step twice in a row is kept once. The page shows no
// line for the question box itself.

import { TOOL_FAILED } from "@software-factory/core";

export const TOOL_PREFIX = "Using mcp__setup__";
// Claude Code reading or searching, as core's activity.ts puts it.
export const SHOWN = /^(Reading|Searching|Looking)/;
// Claude Code changing a file, or running a command, in plain words.
const EDITING = /^(?:Editing|Writing) (.*)$/;
const RUNNING =
  /^(?:Running|Checking the|Installing packages|Building|Working with git)/;
// A step a refusal takes out again: it only says something happened.
const REFUSED =
  /^<!-- step: (?:ask|drop|write_plan|run_app|park|send|card|arrange|call_expert)(?: \| (?:(?!-->).)*?)? -->$/;
// A step, and what it was about when it says ("draw" about "Thank-you page").
export const STEP_MARK = /<!-- step: ([a-z_]+)(?: \| ((?:(?!-->).)*?))? -->/;

// The coach's tool a line names: "Using add choice (setup)", as Claude Code's
// events are put into words (core's activity.ts), or its full name.
export function toolOf(line: string): string | null {
  if (line.startsWith(TOOL_PREFIX)) return line.slice(TOOL_PREFIX.length);
  const named = /^Using (.+?) \(setup\)(?:: .*)?$/.exec(line);
  return named ? (named[1] ?? "").replaceAll(" ", "_") : null;
}

// What a step was about: the words after the tool ("Using draw (setup):
// Thank-you page"), or the file or words read ("Reading src/pay.tsx").
function aboutOf(line: string): string {
  const named = /^Using .+? \(setup\): (.*)$/.exec(line);
  const read =
    /^(?:Reading|Searching for|Looking for files|Looking through:?) (.*)$/.exec(
      line,
    );
  const about = named?.[1] ?? read?.[1] ?? "";
  // A search pattern is not words to show ("(?i)(pickup|ready)").
  if (!named && /[()[\]{}*|\\^$]/.test(about)) return "";
  return about
    .replaceAll("-->", "")
    .replaceAll("|", "/")
    .replace(/\s+/g, " ")
    .trim();
}

function kindOf(line: string): "edit" | "run" | "read" | null {
  if (EDITING.test(line)) return "edit";
  if (RUNNING.test(line)) return "run";
  return SHOWN.test(line) ? "read" : null;
}

function stepOf(line: string, words: string): string | null {
  const tool = toolOf(line);
  if (tool) return withAbout(tool, line);
  const kind = kindOf(line);
  if (!kind) return null;
  // Its own words are reported too: "Looking at…" said is not a step.
  const said = words.replace(/\s+/g, " ");
  if (said.includes(line.replace(/…$/, ""))) return null;
  return kind === "read" ? withAbout(kind, line) : aboutChanged(kind, line);
}

// A file changed (its last two folders and name), a command (what it is for).
function aboutChanged(step: string, line: string): string {
  const file = EDITING.exec(line)?.[1];
  const about = (
    file
      ? file.split("/").slice(-3).join("/")
      : line.slice(line.indexOf(":") + 1 || line.length)
  )
    .replaceAll("-->", "")
    .replaceAll("|", "/")
    .replace(/\s+/g, " ")
    .trim();
  return about && (file || line.includes(":")) ? `${step} | ${about}` : step;
}

function withAbout(step: string, line: string): string {
  const about = aboutOf(line);
  return about ? `${step} | ${about}` : step;
}

function mark(step: string): string {
  return `<!-- step: ${step} -->`;
}

function joined(...parts: string[]): string {
  return parts.filter(Boolean).join("\n\n");
}

// Words, or a step's mark with the ids of the calls it stands for.
type Part = { text: string; calls: string[] };

export class KeptSteps {
  // The turn's words and steps up to its last step; all Claude Code had
  // shown of its words at that step; and all it shows now.
  private parts: Part[] = [];
  private seen = "";
  private live = "";
  // Whether the newest thing reported got a line of its own: only that one
  // may be taken back when its tool fails.
  private added = false;
  // Which files are the shared memory's (its design pages too).
  private isKept: (about: string) => boolean;

  constructor(isKept: (about: string) => boolean = () => false) {
    this.isKept = isKept;
  }

  start(): void {
    this.parts = [];
    this.seen = "";
    this.live = "";
    this.added = false;
  }

  // Claude Code shows its words so far: the words and steps to show.
  wrote(reply: string): string {
    this.live = reply;
    return this.shown();
  }

  // Claude Code reported what it does, with the call's id when it gave one:
  // the words and steps to show when that changed them, null when it did not
  // (not a step, or the same step again).
  took(line: string, call?: string): string | null {
    if (line.startsWith(TOOL_FAILED)) return this.failed(call);
    this.added = false;
    const found = stepOf(line, this.live);
    if (!found) return null;
    const step = mark(this.named(found));
    const words = this.after();
    this.seen = this.live;
    const calls = call ? [call] : [];
    const last = this.parts.at(-1);
    if (!words && last?.text === step) {
      last.calls.push(...calls);
      return null;
    }
    if (words) this.parts.push({ text: words, calls: [] });
    this.parts.push({ text: step, calls });
    this.added = true;
    return this.said();
  }

  private named(step: string): string {
    const about = /^edit \| (.*)$/.exec(step)?.[1];
    return about && this.isKept(about) ? `memory | ${about}` : step;
  }

  // A tool answered with an error. A drawing is kept as one that failed
  // ("Couldn't draw"), not as drawn. A step that only says something
  // happened (a question, a card, the plan, a hand-off, …) is not kept at all
  // when the tool refused; the words around it stay. A step that also stands
  // for a repeat which was not refused stays.
  private failed(call: string | undefined): string | null {
    const at = this.refusedAt(call);
    this.added = false;
    const part = this.parts[at];
    if (!part) return null;
    part.calls = part.calls.filter((one) => one !== call);
    if (part.calls.length > 0) return null;
    if (REFUSED.test(part.text)) {
      this.parts.splice(at, 1);
      return this.shown();
    }
    if (!/^<!-- step: draw[ |]/.test(part.text)) return null;
    part.text = part.text.replace("step: draw", "step: draw_failed");
    return this.shown();
  }

  // Which part the refused call made: found by its id. Without one it is the
  // newest step, and only when that call got a line of its own.
  private refusedAt(call: string | undefined): number {
    if (call) return this.parts.findIndex((one) => one.calls.includes(call));
    return this.added ? this.parts.length - 1 : -1;
  }

  // The turn's answer: with steps, what was shown (Claude Code's result
  // holds only its words after the last step); otherwise its result.
  answer(result: string): string {
    return this.said() ? this.shown() : result;
  }

  private said(): string {
    return joined(...this.parts.map((part) => part.text));
  }

  private shown(): string {
    return joined(this.said(), this.after());
  }

  // Its words after the last step (each answer between two steps starts
  // afresh).
  private after(): string {
    const fresh = this.live.startsWith(this.seen)
      ? this.live.slice(this.seen.length)
      : this.live;
    return fresh.trim();
  }
}
