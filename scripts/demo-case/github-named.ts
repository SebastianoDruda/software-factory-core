// The GitHub project `demo:case -- real-github` uses: Kobble's own entry for
// trying (packages/server/product.json, KOBBLE_TRY_GITHUB), set up under
// Needs setup as "owner/name:board". A name from the setting this replaces
// (~/.software-factory/real-github.json) is carried over once, when the demo
// server starts or the case asks; the old file is the owner's and stays.

import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { kobbleHome, readProduct } from "@software-factory/core";

import {
  saveTrialValue,
  trialValue,
} from "../../packages/server/src/trial-values.ts";

export const KEY = "KOBBLE_TRY_GITHUB";
const DESCRIBED = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../packages/server/product.json",
);
// The owner's Kobble home, also from a copy, whose own settings name another.
const HOME = kobbleHome({});
const BEFORE = join(homedir(), ".software-factory", "real-github.json");

export function carryOver(project: string, before = BEFORE, home = HOME): void {
  if (!existsSync(before)) return;
  const read = readProduct(DESCRIBED);
  if (!("product" in read)) return;
  if (trialValue(project, read.product.id, KEY, home) !== undefined) return;
  let named: { repository?: string; board?: number };
  try {
    named = JSON.parse(readFileSync(before, "utf8")) as typeof named;
  } catch {
    return;
  }
  const { repository, board } = named;
  if (!repository || !board) return;
  const value = `${repository}:${String(board)}`;
  saveTrialValue(read.product, project, KEY, value, home);
}

// What is named now: the setting a trial copy's product was started with,
// else what the owner set up.
export function githubNamed(
  project: string,
  home = HOME,
  before = BEFORE,
): string | undefined {
  carryOver(project, before, home);
  return process.env[KEY] || trialValue(project, "server", KEY, home);
}
