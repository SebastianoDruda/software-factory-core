// A Claude Code that reports what the test says, then ends when it says.

import type { Claude, ClaudeResult, RunOptions } from "@software-factory/core";

export function reporting() {
  let options: RunOptions | null = null;
  let ending: ((result: ClaudeResult) => void) | null = null;
  const claude: Claude = {
    run(given) {
      options = given;
      return new Promise((resolve) => {
        ending = resolve;
      });
    },
  };
  return {
    claude,
    report: (line: string, call?: string) => options?.onActivity(line, call),
    tool: (tool: Parameters<NonNullable<RunOptions["onTool"]>>[0]) =>
      options?.onTool?.(tool),
    write: (text: string) => options?.onText?.(text),
    end: (result: ClaudeResult) => ending?.(result),
  };
}
