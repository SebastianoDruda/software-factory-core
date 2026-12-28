// What Codex says it does, told in the same words as Claude Code's steps
// (activity.ts), and what its hook refused, as Claude Code lists refusals.

import { describeEvent } from "./activity.ts";
import { refusedIn } from "./codex-refusals.ts";
import type { Refusal } from "./events.ts";

type Item = {
  type?: string;
  command?: string;
  commandActions?: {
    type?: string;
    path?: string | null;
    query?: string | null;
  }[];
  changes?: { path?: string; kind?: { type?: string } }[];
  server?: string;
  tool?: string;
  arguments?: unknown;
  path?: string;
  query?: string;
  action?: { type?: string; url?: string | null } | null;
};

type Use = { name: string; input: Record<string, unknown> };

// The command without the shell Codex runs it in (`/bin/bash -lc '…'`).
function unwrapped(command: string): string {
  const found = /^\S*sh\s+-l?c\s+(?:'([\s\S]*)'|"([\s\S]*)"|(\S+))$/.exec(
    command,
  );
  return found?.[1] ?? found?.[2] ?? found?.[3] ?? command;
}

// Codex reads with its shell: a command that only reads or searches is named
// as Claude Code's reading tools are.
function commandUse({ command = "", commandActions = [] }: Item): Use {
  const [only] = commandActions;
  if (commandActions.length === 1 && only?.type === "read" && only.path)
    return { name: "Read", input: { file_path: only.path } };
  if (commandActions.length === 1 && only?.type === "search" && only.query)
    return { name: "Grep", input: { pattern: only.query } };
  return { name: "Bash", input: { command: unwrapped(command) } };
}

const USES: Record<string, (item: Item) => Use[]> = {
  commandExecution: (item) => [commandUse(item)],
  fileChange: ({ changes = [] }) =>
    changes.map(({ path, kind }) => ({
      name: kind?.type === "add" ? "Write" : "Edit",
      input: { file_path: path },
    })),
  mcpToolCall: ({ server = "", tool = "", arguments: input }) => [
    {
      name: `mcp__${server}__${tool}`,
      input: (input ?? {}) as Record<string, unknown>,
    },
  ],
  imageView: ({ path }) => [{ name: "Read", input: { file_path: path } }],
  webSearch: ({ query, action }) => [
    action?.url
      ? { name: "WebFetch", input: { url: action.url } }
      : { name: "WebSearch", input: { query } },
  ],
};

// The steps an item Codex started is, in plain lines; none for its own words.
export function stepsOf(item: unknown, cwd: string): string[] {
  const one = (item ?? {}) as Item;
  if (one.type === "reasoning") return ["Thinking through the next step"];
  if (one.type === "plan") return ["Planning next steps"];
  const uses = USES[one.type ?? ""]?.(one) ?? [];
  return describeEvent(
    {
      type: "assistant",
      message: {
        content: uses.map((use) => ({ type: "tool_use", ...use })),
      },
    },
    cwd,
  );
}

// What a hook's run refused, when it did.
export function refusalOf(run: unknown): Refusal | null {
  const { status, entries = [] } = (run ?? {}) as {
    status?: string;
    entries?: { text?: string }[];
  };
  if (status !== "blocked") return null;
  const command = entries
    .map(({ text = "" }) => refusedIn(text))
    .find((one) => one !== null);
  return command ? { tool: "Bash", path: command } : null;
}

// The files a finished change wrote.
export function changedFiles(item: unknown): string[] {
  const one = (item ?? {}) as Item & { status?: string };
  if (one.type !== "fileChange" || one.status !== "completed") return [];
  return (one.changes ?? []).flatMap(({ path }) => (path ? [path] : []));
}
