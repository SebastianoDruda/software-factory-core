// Reads the lines Claude Code prints (stream-json): the reply as it is being
// written, and the result at the end.

export type ClaudeResult = {
  ok: boolean;
  text: string;
  // Only when words told in the turn were taken in: the answer written
  // since (the last of them), where `text` is the whole turn's.
  latest?: string;
  error?: string;
  // The program that ran, on a turn that failed and was not Claude Code's.
  by?: "codex";
  // Stopped before the program began to work on the question: it does not
  // have it, so it has to be said again.
  unbegun?: true;
  // Claude's conversation id, to continue the same conversation later.
  session?: string;
  // What its permissions refused during the turn: the tool and the path (or
  // the start of the command).
  refused?: Refusal[];
};

export type Refusal = { tool: string; path: string };

export type ClaudeEvent = {
  type?: string;
  subtype?: string;
  is_error?: boolean;
  result?: string;
  session_id?: string;
  permission_denials?: {
    tool_name?: string;
    tool_input?: { file_path?: unknown; command?: unknown };
  }[];
  event?: {
    type?: string;
    delta?: { type?: string; text?: string; partial_json?: string };
    content_block?: { type?: string; name?: string };
  } | null;
};

// One printed line as an event, or null when it is not JSON.
export function readEvent(line: string): ClaudeEvent | null {
  try {
    return JSON.parse(line) as ClaudeEvent;
  } catch {
    return null;
  }
}

// For a part of the reply being written: the reply so far, given what was
// written before this event.
export function replySoFar(event: ClaudeEvent, writing: string): string {
  const part = event.event;
  let reply = writing;
  if (part?.type === "message_start") reply = "";
  if (part?.delta?.type === "text_delta") reply += part.delta.text ?? "";
  return reply;
}

// A tool call while its arguments are written: the tool's full name, and what
// is written of its arguments so far (JSON that has not ended).
export type ToolWritten = { name: string; input: string };

// The tool call being written after this event, given the one before it; none
// from the reply's next message on.
export function toolSoFar(
  event: ClaudeEvent,
  written: ToolWritten | null,
): ToolWritten | null {
  const part = event.event;
  if (part?.type === "message_start") return null;
  if (part?.content_block?.type === "tool_use")
    return { name: part.content_block.name ?? "", input: "" };
  if (written && part?.delta?.type === "input_json_delta")
    return {
      ...written,
      input: written.input + (part.delta.partial_json ?? ""),
    };
  return written;
}

// Whether this event is part of its thinking before (or between) its words.
// Claude Code starting to answer a message (its "init", before each turn).
export function isStart(event: ClaudeEvent): boolean {
  return event.type === "system" && event.subtype === "init";
}

// The events of Claude Code at work: its words, its tool calls and their
// results.
const WORK = new Set(["assistant", "user", "stream_event"]);

export function isWork(event: ClaudeEvent): boolean {
  return isStart(event) || WORK.has(event.type ?? "");
}

export function addsThinking(event: ClaudeEvent): boolean {
  return event.event?.delta?.type === "thinking_delta";
}

// Whether this event adds text to the reply being written.
export function addsText(event: ClaudeEvent): boolean {
  return event.event?.delta?.type === "text_delta";
}

// What the permissions refused in a turn, as the result event lists it.
function refusalsOf(event: ClaudeEvent): Refusal[] {
  return (event.permission_denials ?? []).map((one) => {
    const input = one.tool_input;
    const path = input?.file_path ?? input?.command;
    return {
      tool: one.tool_name ?? "unknown",
      path: typeof path === "string" ? path.slice(0, 200) : "",
    };
  });
}

// The result event as a ClaudeResult; `errors` is what Claude printed as errors.
export function resultOf(event: ClaudeEvent, errors = ""): ClaudeResult {
  const refused = refusalsOf(event);
  const result = answerOf(event, errors);
  return refused.length > 0 ? { ...result, refused } : result;
}

// The answer or the error of the turn, without what was refused.
function answerOf(event: ClaudeEvent, errors: string): ClaudeResult {
  return event.is_error
    ? {
        ok: false,
        text: "",
        error: [String(event.result ?? event.subtype), errors.trim()]
          .filter(Boolean)
          .join(" "),
        session: event.session_id,
      }
    : {
        ok: true,
        text: event.result ?? "",
        session: event.session_id,
      };
}
