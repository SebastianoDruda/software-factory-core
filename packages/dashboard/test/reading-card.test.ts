import assert from "node:assert/strict";
import { test } from "node:test";

import { LOCALES } from "../src/i18n/locale.ts";
import { messagesIn } from "../src/i18n/messages.ts";
import { stopWords } from "../src/i18n/server-texts.ts";
import { resources } from "../src/i18n/resources.ts";
import { boardIsEmpty } from "../src/extensions/explorations/board/reading.ts";

// The empty board's one quiet line (no card over the board, no steps: the
// chat shows what Doodle does), and why Doodle stopped, in each language.

const pageWith = (
  things: number,
  status: string,
  talk: { writing: string | null; problem: string | null },
) =>
  ({
    exploration: { status },
    // The idea card is always on the board; the explorer draws the rest.
    board: {
      things: [
        { kind: "idea" },
        ...Array.from({ length: things }, () => ({ kind: "note" })),
      ],
    },
    talk,
  }) as never;

test("the quiet line shows on a board with nothing drawn yet, never over things", () => {
  const idle = { writing: null, problem: null };
  assert.equal(boardIsEmpty(pageWith(0, "exploring", idle)), true);
  assert.equal(
    boardIsEmpty(pageWith(0, "exploring", { writing: "", problem: null })),
    true,
  );
  assert.equal(boardIsEmpty(pageWith(1, "exploring", idle)), false);
  assert.equal(boardIsEmpty(pageWith(0, "waiting", idle)), false);
});

test("the reason is in plain words in each language, with the way out apart", () => {
  const server = {
    signedOut:
      "Claude Code is not signed in. Run claude once in a terminal to sign in, then try again.",
    none: "The explorer stopped: no reason given. Try again.",
    some: "The explorer stopped: it ran out of room. Try again.",
  };
  const en = messagesIn("en");
  assert.equal(
    stopWords(server.signedOut, en).reason,
    "Claude Code is not signed in",
  );
  assert.equal(
    stopWords(server.none, en).reason,
    "The explorer stopped: no reason given",
  );
  assert.equal(
    stopWords(server.some, en).reason,
    "The explorer stopped: it ran out of room",
  );
  assert.equal(
    stopWords("Claude Code is not on this computer. Install it.", en).reason,
    "Claude Code is not on this computer",
  );
  assert.equal(stopWords("Something else.", en).reason, "Something else");
  for (const locale of LOCALES.filter((one) => one !== "en")) {
    const said = messagesIn(locale);
    for (const problem of Object.values(server))
      assert.notEqual(
        stopWords(problem, said).reason,
        stopWords(problem, en).reason,
        `${locale}: ${problem}`,
      );
  }
});

test("a Codex that ended in the middle of an answer, in each language", () => {
  const server = (how: string) =>
    `Sprocket stopped: Codex stopped in the middle of its answer (${how}). Try again.`;
  const said = (locale: (typeof LOCALES)[number], how: string) =>
    stopWords(server(how), messagesIn(locale), "Sprocket").reason;
  assert.deepEqual(
    ["en", "de", "it"].map((locale) => said(locale as "en", "exit code 1")),
    [
      "Sprocket stopped: Codex stopped in the middle of its answer (exit code 1)",
      "Sprocket hat angehalten: Codex hat mitten in der Antwort aufgehört (Exit-Code 1)",
      "Sprocket si è fermato: Codex si è fermato a metà della risposta (codice di uscita 1)",
    ],
  );
  for (const locale of LOCALES)
    assert.match(said(locale, "signal SIGKILL"), / SIGKILL\)$/);
  assert.match(said("de", "signal SIGKILL"), /beendet durch/);
  assert.match(said("it", "signal SIGKILL"), /terminato da/);
});

test("the old reading card's words are gone; the quiet line names Doodle in every language", () => {
  for (const locale of LOCALES) {
    const explore = resources[locale].translation.explore as Record<
      string,
      unknown
    >;
    assert.equal(explore["reading"], undefined, locale);
    assert.match(
      String((explore["board"] as Record<string, string>)["empty"]),
      /\{\{name\}\}/,
      locale,
    );
  }
});
