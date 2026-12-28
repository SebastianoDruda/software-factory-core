// Which shell commands Codex's hook refuses, and how a refusal is read back.

import { all, refusedCommand } from "./command-rules.ts";

export type GuardRules = {
  // The commands of the run's rules, as Claude Code writes them ("gh *").
  commands: string[];
  // Also long pauses and database containers: not in a shell of its own.
  waits: boolean;
};

// A rule's words as Claude Code reads them: `*` is anything, a trailing
// `:*` or ` *` also the command alone.
function matches(rule: string, command: string): boolean {
  const prefix = /[: ]\*$/.exec(rule);
  const body = prefix ? rule.slice(0, prefix.index) : rule;
  const pattern = body
    .split("*")
    .map((part) => part.replaceAll(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${pattern}${prefix ? "( .*)?" : ""}$`, "s").test(command);
}

const SAID = "Kobble refuses this command: ";

export function codexRefusal(
  command: string,
  { commands, waits }: GuardRules,
): string | null {
  const each = [command, ...all(command).map(({ words }) => words.join(" "))];
  const rule = commands.some((one) => each.some((part) => matches(one, part)));
  const why = waits ? refusedCommand(command) : null;
  if (!rule && !why) return null;
  return [
    // On one line, to be read back whole; as long as Claude Code's (events.ts).
    `${SAID}${command.slice(0, 200).replaceAll("\n", "; ")}`,
    why ?? "It is not yours to do: do not get it done another way.",
  ].join("\n");
}

// The command a refusal of the hook names; null for other words.
export const refusedIn = (said: string): string | null =>
  said.startsWith(SAID) ? (said.slice(SAID.length).split("\n")[0] ?? "") : null;
