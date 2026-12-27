// Connecting Ship to the way the project deploys already. A press has Parcel
// look for it (look.ts) and ask once; yes makes a card that connects it to
// release.after, no leaves everything as it is. The answer goes into the
// shared memory, so another computer knows it too; what a look found, and
// that shipping was started here, stay on this computer.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { FACTORY_FOLDER } from "@software-factory/core";
import { z } from "zod";

import type { Cards } from "../../cards/cards.ts";
import { MEMORY_PATH, put, textOf } from "../../memory/files.ts";
import { Refused } from "../../refused.ts";
import { type Look, type Looked, type Script, scriptSchema } from "./look.ts";
import { hasOwnWay } from "./own-way.ts";

export const ANSWER_PATH = `${MEMORY_PATH}/taste/ship-and-deploy.md`;

const answerSchema = z.discriminatedUnion("answer", [
  z.object({ answer: z.literal("no") }),
  z.object({ answer: z.literal("yes"), card: z.number() }),
]);

type Answer = z.infer<typeof answerSchema>;

const MARK = /<!-- software-factory:ship-connect (\{.*\}) -->/;

const keptSchema = z.object({
  begun: z.boolean(),
  found: z
    .discriminatedUnion("kind", [
      z.object({ kind: z.literal("nothing") }),
      z.object({ kind: z.literal("failed") }),
      scriptSchema.extend({ kind: z.literal("script") }),
    ])
    .nullable(),
});

type Kept = z.infer<typeof keptSchema>;

export type ConnectLine =
  Looked | { kind: "looking" } | { kind: "card"; card: number };

export type ConnectView = {
  // Shipping was started for this project, so its empty page is over.
  begun: boolean;
  // Whether "Connect a script" is offered.
  offer: boolean;
  // Parcel's line under the next version.
  line: ConnectLine | null;
};

type Options = {
  project: string;
  look: Look;
  // The connected board's cards.
  cards: () => Cards;
  // Called once yes made a card, so the board is read again and shows it.
  carded: () => void;
  changed: () => void;
};

export class Connect {
  private readonly options: Options;
  private readonly file: string;
  private looking = false;
  private answering = false;

  constructor(options: Options) {
    this.options = options;
    this.file = join(
      options.project,
      FACTORY_FOLDER,
      "settings",
      "release-connect.json",
    );
  }

  // `last`: the last release's number; none before the first.
  view(last: string | null): ConnectView {
    const kept = this.read();
    const answer = this.answer();
    const begun = kept.begun || answer !== null;
    if (hasOwnWay(this.options.project))
      return { begun, offer: false, line: null };
    const line = this.line(kept, answer);
    return { begun, offer: offered(line, answer, last), line };
  }

  private line(kept: Kept, answer: Answer | null): ConnectLine | null {
    if (this.looking) return { kind: "looking" };
    if (kept.found) return kept.found;
    return answer?.answer === "yes"
      ? { kind: "card", card: answer.card }
      : null;
  }

  // Somebody pressed Start, Connect a script or Try again: Parcel looks,
  // unless the project has its own way. The page hears when it is done.
  start(): void {
    const own = hasOwnWay(this.options.project);
    if (this.looking) return;
    // Kept as failed until it ends, so a factory stopped on the way says so.
    this.write({ begun: true, found: own ? null : { kind: "failed" } });
    this.looking = !own;
    this.options.changed();
    if (own) return;
    void this.options
      .look()
      .catch((): Looked => ({ kind: "failed" }))
      .then((found) => {
        this.looking = false;
        this.write({ begun: true, found });
        this.options.changed();
      });
  }

  async give(yes: boolean): Promise<void> {
    const { found } = this.read();
    if (this.answering || found?.kind !== "script")
      throw new Refused("There is nothing to answer any more.");
    this.answering = true;
    try {
      if (yes) {
        const { number } = await this.options
          .cards()
          .create(titleOf(found), bodyOf(found), "todo");
        this.keep({ answer: "yes", card: number }, found.command);
        this.options.carded();
      } else this.keep({ answer: "no" }, found.command);
      this.write({ begun: true, found: null });
    } finally {
      this.answering = false;
    }
    this.options.changed();
  }

  // After a release, a look that found nothing, or could not be done, has
  // been said long enough. A question still waits for its answer.
  shipped(): void {
    const kept = this.read();
    if (kept.found && kept.found.kind !== "script")
      this.write({ ...kept, found: null });
  }

  private answer(): Answer | null {
    const marked = MARK.exec(
      textOf(this.options.project, ANSWER_PATH) ?? "",
    )?.[1];
    if (!marked) return null;
    try {
      return answerSchema.parse(JSON.parse(marked));
    } catch {
      return null;
    }
  }

  private keep(answer: Answer, command: string): void {
    put(
      this.options.project,
      ANSWER_PATH,
      [
        "# Whether Ship runs our own way to deploy",
        "",
        `<!-- software-factory:ship-connect ${JSON.stringify(answer)} -->`,
        "",
        answer.answer === "yes"
          ? `- Ship is to run \`${command}\` after each release: the team said yes on Shipping (card #${String(answer.card)}).`
          : `- Ship only makes the version on GitHub: the team chose not to have it run \`${command}\`.`,
        "",
      ].join("\n"),
    );
  }

  private read(): Kept {
    try {
      return keptSchema.parse(JSON.parse(readFileSync(this.file, "utf8")));
    } catch {
      return { begun: false, found: null };
    }
  }

  private write(kept: Kept): void {
    mkdirSync(dirname(this.file), { recursive: true });
    writeFileSync(this.file, `${JSON.stringify(kept, null, 2)}\n`);
  }
}

// Offered after a no, after a look that found nothing, and to a project that
// has shipped before; never while a look runs or a question waits, nor after
// a yes.
function offered(
  line: ConnectLine | null,
  answer: Answer | null,
  last: string | null,
): boolean {
  if (line?.kind === "nothing") return true;
  if (line !== null || answer?.answer === "yes") return false;
  return answer !== null || last !== null;
}

// A card's title is shown as plain text, so no backticks.
const titleOf = ({ command }: Script) => `Ship runs ${command}`;

function bodyOf({ command, says, today }: Script): string {
  return [
    `${says.en} Ship should run it after each release: set \`release.after\` in \`factory/factory.json\` so that it runs \`${command}\`.`,
    "",
    "**What has to be true**",
    "",
    "- It brings the released version (the tag in `FACTORY_TAG`), not the newest main. It runs in a clean copy of the code at that tag, so it installs what it needs itself.",
    "- It checks that the version arrived, and fails (exit code other than 0) when it did not, or when the place cannot be reached.",
    "- **Run again** really tries again: a try that failed half way never counts as done.",
    "- It never runs twice at the same time, also when something else starts it.",
    ...(today
      ? [
          `- ${today.en} With this it goes live only when somebody ships, so take that automatic start away.`,
        ]
      : []),
    "- It uses the sign-in the computer already has. Kobble gets no server access and holds no keys.",
    "",
    "While building it, never run it against the real place.",
  ].join("\n");
}
