// The tools that write what was seen of a card: `note`, the card's one page
// (Build and Try it), and `result`, one open line at a time (Run the checks,
// open-lines-run.ts).

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { toolAnswer } from "../../../mcp.ts";
import {
  COMPUTERS,
  type ComputerKind,
  RESULTS,
  type Result,
} from "../../../page-view.ts";
import { pageText, writeAgentPage } from "./page-file.ts";
import { needsMark, PERSON_MARK } from "./page.ts";
import type { StepSession } from "./step-tools.ts";

// What a session of Run the checks saw of one line, by its number in the
// list it was given.
export type LineReport = {
  line: number;
  result: Result;
  saw: string;
  needs?: ComputerKind;
  person?: boolean;
};

// What Try it says of its open lines, kept as a mark under each.
export type OpenLine = {
  line: string;
  needs?: ComputerKind;
  for_person?: boolean;
};

export function withLineMarks(page: string, open: OpenLine[]): string {
  const lines = page.split("\n");
  for (const one of open) {
    const at = lines.findIndex(
      (line) =>
        /^[-*] \[[ ~]\] /.test(line) &&
        line.slice(6).trim() === one.line.trim(),
    );
    if (at < 0) continue;
    const marks = [
      one.needs ? needsMark(one.needs) : "",
      one.for_person ? PERSON_MARK : "",
    ].filter(Boolean);
    lines.splice(at + 1, 0, ...marks.map((mark) => `  ${mark}`));
  }
  return lines.join("\n");
}

const openLines = z
  .array(
    z.object({
      line: z.string().describe("The words of a `[ ]` or `[~]` line."),
      needs: z
        .enum(COMPUTERS)
        .optional()
        .describe(
          "The kind of computer it can only be tried on, when it needs one.",
        ),
      for_person: z
        .boolean()
        .optional()
        .describe(
          "Only the owner can try it (their own Safari, their phone): write short steps under it.",
        ),
    }),
  )
  .optional();

export function noting(
  tools: McpServer,
  { copy, card, step }: StepSession,
): void {
  const open: Record<string, typeof openLines> =
    step === "try" ? { open_lines: openLines } : {};
  tools.registerTool(
    "note",
    {
      description:
        "Writes the card's one page, in Markdown, replacing what it held: a heading, what is different, pictures (`![what it shows](issue-7-name.png)`, saved in the run's folder), " +
        "and lines you mark (`- [x]` works, `- [!]` failed, `- [~]` partly tried, `- [ ]` not tried) with what is under them indented.",
      inputSchema: { page: z.string(), ...open },
    },
    (args: Record<string, unknown>) =>
      toolAnswer(() => {
        const marked = (args.open_lines ?? []) as OpenLine[];
        writeAgentPage(copy, card, withLineMarks(String(args.page), marked));
        return `Saved. The page is ${String(pageText(copy, card).length)} characters long.`;
      }),
  );
}

const RESULT_ABOUT = [
  "Records what you saw of one line of your list, at once. Call it for each line as soon as you know.",
  "`saw` is a short note in Markdown, in place of the words under the line (no pictures).",
  "A line only the owner can try stays `untried` with `for_person` and short steps in `saw`.",
].join(" ");

export function reporting(tools: McpServer, { report }: StepSession): void {
  if (!report) return;
  tools.registerTool(
    "result",
    {
      description: RESULT_ABOUT,
      inputSchema: {
        line: z.number().int().describe("The line's number in your list."),
        result: z.enum(RESULTS),
        saw: z.string(),
        needs: z.enum(COMPUTERS).optional(),
        for_person: z.boolean().optional(),
      },
    },
    (args) =>
      toolAnswer(() =>
        report({
          line: args.line,
          result: args.result,
          saw: args.saw,
          ...(args.needs ? { needs: args.needs } : {}),
          ...(args.for_person ? { person: true } : {}),
        }),
      ),
  );
}
