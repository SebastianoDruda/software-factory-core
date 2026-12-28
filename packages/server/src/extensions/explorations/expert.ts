// The Expert in an exploration: it looks, and Doodle asks what it finds, in
// the Expert's name, one question at a time. It looks
//   - along, after each answered question and each new or changed drawing,
//     in the background, one look at a time, saying something only when
//     something would really go wrong;
//   - once over the whole plan, before what they'll get is first shown;
//   - when asked: by a person (under Not sure?, on a card, at a part of the
//     plan, or "@Expert"), or by Doodle (call_expert).
// A press adds no message in the person's name. What is found while a
// person writes still comes. Everything it finds is kept (expert-state.ts).

import {
  type Claude,
  type ExpertNote,
  type ExpertFinding,
  type KobbleStore,
  noteOf,
} from "@software-factory/core";

import type { Talk } from "../../coach/talk.ts";
import { logged } from "../../kobble/logged-store.ts";
import { ChatNews } from "./chat-news.ts";
import type { Moment } from "./expert-prompt.ts";
import { review, type Review } from "./expert-review.ts";
import {
  expertStateOf,
  findingOf,
  keepFindings,
  saveExpertState,
  setFinding,
} from "./expert-state.ts";

export type ExpertOn = {
  claude: Claude;
  project: string;
  root: string;
  store: () => KobbleStore;
  talk: (id: string) => Talk;
  onChange: () => void;
  // Words for Doodle now: into the answer it is writing, or as a short turn
  // of their own; never over a question that waits.
  deliver: (id: string, words: string) => void;
};

// What the page shows while it looks because somebody asked, or before what
// they'll get. Looking along shows nothing.
export type Looking = {
  kind: "plan" | "talk" | "card" | "question";
  title?: string;
  thing?: string;
  ask?: string;
};

// Where a person asked it from.
export type AskedBy = {
  words: string;
  // Under Doodle's question: it only says what it thinks.
  ask?: string;
  // On a card of the board, or at a part of the plan: its title.
  thing?: string;
  title?: string;
};

// How long a tool of Doodle's may wait for a look (it has 11 minutes).
const WAIT_MS = 10 * 60_000;

const SPOKE =
  "The team wrote while you waited: answer them. What the Expert finds you hear after that.";

export class ExpertInChat {
  private readonly on: ExpertOn;
  // What Doodle has not heard yet.
  readonly news = new ChatNews();
  private readonly looks = new Map<string, Looking[]>();
  // Waits that a person's words end.
  private readonly waiting = new Map<string, Set<() => void>>();
  // What is new and not looked at along, by exploration; a key is there
  // while a look along runs.
  private readonly along = new Map<string, string[]>();
  // The one read of the whole plan, while it runs: whether it could look.
  private readonly reads = new Map<string, Promise<boolean>>();

  constructor(on: ExpertOn) {
    this.on = on;
  }

  thinking(id: string): boolean {
    return this.looking(id) !== null;
  }

  looking(id: string): Looking | null {
    return this.looks.get(id)?.at(-1) ?? null;
  }

  personSpoke(id: string): void {
    for (const end of this.waiting.get(id) ?? []) end();
  }

  // Something new was decided or drawn: it looks in the background. While a
  // look runs, what comes waits for the next one, all of it together.
  lookAlong(id: string, about: string): void {
    if (!this.exploring(id)) return;
    const next = this.along.get(id);
    if (next) {
      next.push(about);
      return;
    }
    this.along.set(id, []);
    void this.follow(id, [about]);
  }

  private async follow(id: string, about: string[]): Promise<void> {
    try {
      const found = await this.kept(id, { kind: "along", about });
      if (found) this.tell(id, found.findings);
    } finally {
      const more = this.along.get(id) ?? [];
      if (more.length > 0 && this.exploring(id)) {
        this.along.set(id, []);
        void this.follow(id, more);
      } else this.along.delete(id);
    }
  }

  // Asked by a person. Under a question it says what it thinks, there; on a
  // card, the plan or in words it brings a question when there is something
  // to decide, and its box alone otherwise.
  async ask(id: string, asked: AskedBy): Promise<void> {
    const moment: Moment = {
      kind: "asked",
      by: "person",
      asked: asked.words.trim(),
    };
    const found = await this.shown(id, lookingFor(asked), () =>
      this.kept(id, moment, asked.ask ? "said" : "found"),
    );
    if (!this.exploring(id)) return;
    if (asked.ask) {
      this.note(id, asked.ask, found);
      return;
    }
    if (found && found.findings.length > 0) this.tell(id, found.findings);
    else this.say(id, asked, found);
  }

  // What it thinks of Doodle's question, kept with it; Doodle hears it with
  // the answer.
  private note(id: string, ask: string, found: Kept): void {
    const note = thoughtOf(found);
    this.on.talk(id).rewrite(
      (one) => one.ask?.id === ask,
      (one) => ({
        ...one,
        ...(one.ask?.kind === "answers" ? { ask: { ...one.ask, note } } : {}),
      }),
    );
    if (note.what)
      this.news.add(
        id,
        `they asked the Expert about your question; under it, it said: ${note.what}`,
      );
    this.on.onChange();
  }

  private say(id: string, asked: AskedBy, found: Kept): void {
    const note = thoughtOf(found);
    this.on.talk(id).post({ from: "expert", text: note.what, note });
    const about = asked.title ? ` about “${asked.title}”` : "";
    if (note.what)
      this.news.add(
        id,
        `they asked the Expert${about}; it said in the chat, and nothing is to be decided: ${note.what}`,
      );
  }

  // Doodle's call_expert: it waits for what is found, unless the person
  // writes meanwhile.
  async call(id: string, asked: string): Promise<string> {
    const work = this.shown(id, { kind: "talk" }, () =>
      this.kept(id, { kind: "asked", by: "kobold", asked: asked.trim() }),
    );
    const done = await this.waited(id, work);
    if (done === null) {
      void work.then((found) => {
        if (found) this.tell(id, found.findings);
      });
      return SPOKE;
    }
    const found = done.value;
    if (!found) return "The Expert could not look just now. Say so in a line.";
    if (found.findings.length > 0) return forDoodle(found.findings);
    return `The Expert looked: nothing to decide. ${found.say?.what ?? ""}`.trim();
  }

  // The one read of the whole plan, before what they'll get is first shown.
  // What to tell Doodle instead of showing it, or null when it shows: found
  // nothing, could not look, or it was read already.
  async readBeforeReady(id: string): Promise<string | null> {
    const store = this.on.store();
    let read = this.reads.get(id);
    if (!read) {
      const state = expertStateOf(store, id);
      if (state.read) return null;
      const at = new Date().toISOString();
      saveExpertState(store, id, { ...state, read: { at, ok: false } });
      read = this.shown(id, { kind: "plan" }, () =>
        this.kept(id, { kind: "read" }),
      )
        .then((found) => {
          if (found)
            saveExpertState(store, id, {
              ...expertStateOf(store, id),
              read: { at, ok: true },
            });
          return found !== null;
        })
        .finally(() => this.reads.delete(id));
      this.reads.set(id, read);
    }
    const done = await this.waited(id, read);
    if (done === null) {
      void read.then(() => {
        this.tell(id, this.untold(id));
      });
      return SPOKE;
    }
    const found = this.untold(id);
    return found.length > 0 ? forDoodle(found) : null;
  }

  // Doodle shows what they'll get: what it settled itself, and the rest is
  // left to the builder. How many, once the plan was read.
  ready(
    id: string,
    settled: { finding: string; how: string }[],
  ): { left: number } | undefined {
    const store = this.on.store();
    // What the team left to the builder stays left, whatever Doodle says.
    for (const one of settled)
      if (findingOf(store, id, one.finding)?.state !== "left")
        setFinding(store, id, one.finding, { state: "settled", how: one.how });
    for (const one of this.untold(id))
      setFinding(store, id, one.id, { state: "left" });
    const state = expertStateOf(store, id);
    if (!state.read?.ok) return undefined;
    return {
      left: state.findings.filter((one) => one.state === "left").length,
    };
  }

  private untold(id: string): ExpertFinding[] {
    return expertStateOf(this.on.store(), id).findings.filter(
      (one) => one.state === "found",
    );
  }

  // A look, its findings kept (as `state`); null when it could not look.
  private async kept(
    id: string,
    moment: Moment,
    state: "found" | "said" = "found",
  ): Promise<Kept> {
    if (!this.exploring(id)) return null;
    let found: Review;
    try {
      found = await review(this.on, { id, moment });
    } catch (error) {
      logged(this.on.store(), id, () => [
        { event: "expert-review-failed", why: String(error) },
      ]);
      return null;
    }
    if (!found || !this.exploring(id)) return null;
    const findings = keepFindings(
      this.on.store(),
      id,
      found.findings.map((one) => ({ ...one, state })),
    );
    return { findings, say: found.say };
  }

  private tell(id: string, findings: ExpertFinding[]): void {
    if (findings.length > 0 && this.exploring(id))
      this.on.deliver(id, `the Expert found something. ${forDoodle(findings)}`);
  }

  private exploring(id: string): boolean {
    const one = this.on.store().get("explorations", id);
    return one?.status === "exploring" && one.handOff?.state !== "sending";
  }

  private async shown<T>(
    id: string,
    looking: Looking,
    work: () => Promise<T>,
  ): Promise<T> {
    this.looks.set(id, [...(this.looks.get(id) ?? []), looking]);
    this.on.onChange();
    try {
      return await work();
    } finally {
      this.looks.set(
        id,
        (this.looks.get(id) ?? []).filter((one) => one !== looking),
      );
      this.on.onChange();
    }
  }

  // What the work came to, or null once the person wrote (or it takes
  // longer than a tool may).
  private async waited<T>(
    id: string,
    work: Promise<T>,
  ): Promise<{ value: T } | null> {
    const ends = this.waiting.get(id) ?? new Set();
    this.waiting.set(id, ends);
    let end = () => {};
    const spoke = new Promise<null>((resolve) => {
      end = () => {
        resolve(null);
      };
    });
    ends.add(end);
    const late = setTimeout(end, WAIT_MS);
    late.unref();
    try {
      return await Promise.race([work.then((value) => ({ value })), spoke]);
    } finally {
      clearTimeout(late);
      ends.delete(end);
    }
  }
}

type Kept = {
  findings: ExpertFinding[];
  say: NonNullable<Review>["say"];
} | null;

// The box's words when it says something: nothing in it when it could not
// look, which the page words itself.
function thoughtOf(found: Kept): ExpertNote {
  const finding = found?.findings[0];
  if (finding) return noteOf(finding);
  return found?.say ?? { title: "", what: "", why: "" };
}

function lookingFor(asked: AskedBy): Looking {
  if (asked.ask) return { kind: "question", ask: asked.ask };
  if (asked.thing)
    return {
      kind: "card",
      thing: asked.thing,
      ...(asked.title ? { title: asked.title } : {}),
    };
  return asked.title ? { kind: "card", title: asked.title } : { kind: "talk" };
}

// What Doodle is told of what was found.
export function forDoodle(findings: ExpertFinding[]): string {
  return [
    "A real choice: ask it with `ask`, naming its `finding`, in a short question: the box already shows what it noticed. One clear answer: fix it, say so in a line, and name it in `ready`'s `settled`. No longer fits: leave it.",
    ...findings.map((one) =>
      [
        `${one.id} (${one.kind}) ${one.title}.`,
        `What it noticed: ${one.what}`,
        ...(one.todo ? [`What it would do: ${one.todo}`] : []),
        ...(one.on ? [`On the board: ${one.on}`] : []),
      ].join(" "),
    ),
  ].join("\n");
}
