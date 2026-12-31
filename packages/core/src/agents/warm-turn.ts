// A turn of a conversation kept open with Claude Code (warm.ts): what was
// asked, what is written of the answer so far, and what was told meanwhile.

import type { RunOptions } from "./claude.ts";
import type { ClaudeResult, ToolWritten } from "./events.ts";

export type Turn = {
  options: RunOptions;
  writing: string;
  // The tool call being written now.
  tool: ToolWritten | null;
  resolve(result: ClaudeResult): void;
  timer: NodeJS.Timeout;
  // Told something since Claude Code last started answering: an answer
  // with only words cannot take it in, so Claude Code answers it after, in
  // a turn of its own, and both answers make this turn's.
  told: boolean;
  answered: string[];
  // How many answers of `answered` the words shown stopped at (what was
  // told was taken in after them), and how many messages told are not
  // taken in yet.
  shown: number;
  pending: number;
  tookIn: boolean;
  follow: NodeJS.Timeout | null;
  // Thinking now, before or between its words (said once each time).
  thinking: boolean;
};
