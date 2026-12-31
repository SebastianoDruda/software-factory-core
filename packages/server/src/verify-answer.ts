// What `software-factory verify` was asked: every product's check, the ones
// a push changes, the tests near a change, or every check run apart.

import { readFileSync, writeFileSync } from "node:fs";

import { allKits } from "@software-factory/kits";

import type { Cards } from "./cards/cards.ts";
import { bringProjectBrowsers } from "./test-browser.ts";
import { verifyHere, verifyPushed } from "./verify-command.ts";
import { realShell } from "./verify-shells.ts";
import { LONG_RESULT, verifyLong } from "./verify-long.ts";
import { verifyNear } from "./verify-near.ts";

export const VERIFY_USAGE = `software-factory verify [file…] [--pushed]   each product's verify command (with files: the products they are in;
                                             --pushed: the ones a push changes, from git's pre-push input)
software-factory verify --near [test…]       lint, format and types, then the tests near your change (or the ones named)
software-factory verify --long [file…]       every check, run apart: run it again for the result`;

export async function verifyAnswer(
  from: string,
  rest: string[],
  out: (line: string) => void,
  values: Record<string, string | boolean | undefined>,
  cards?: (from: string) => Cards,
): Promise<number> {
  await bringProjectBrowsers(from, out);
  if (values.near === true) return verifyNear(from, rest, out, realShell);
  if (values.long === true) return await verifyLong(from, rest, out);
  const code = await (values.pushed === true
    ? verifyPushed(from, readInput(), allKits, out, {
        ...(cards ? { cards: () => cards(from) } : {}),
      })
    : verifyHere(from, rest, allKits, out));
  const result = process.env[LONG_RESULT];
  if (result) writeFileSync(result, String(code));
  return code;
}

// What the command was given on its standard input (git's lines for a hook);
// nothing when there is none.
function readInput(): string {
  try {
    return readFileSync(0, "utf8");
  } catch {
    return "";
  }
}
