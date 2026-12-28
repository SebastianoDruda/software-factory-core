// What a question says in words, for the message it stands under.

import type { Ask } from "@software-factory/core";

// The words Doodle's message carries when it said nothing beside the
// question.
export function askWords(ask: Ask): string {
  if (ask.kind === "ready") return ask.lines.join("\n");
  if (ask.kind === "result") return ask.result.join("\n");
  return ask.kind === "confirm" ? ask.statement : ask.question;
}

// An answer that said nothing but the steps it took says the question.
export function withWords(text: string, ask: Ask): string {
  const words = text.replaceAll(/<!-- step: [^>]*? -->/g, "").trim();
  return words ? text : `${text}\n\n${askWords(ask)}`.trim();
}
