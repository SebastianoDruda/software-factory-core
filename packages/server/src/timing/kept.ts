// What a timing keeps in factory/scratch/time/results.json, and whether it
// still holds: it does while the product's code is as it was timed.

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { relative } from "node:path";

import { GIT } from "@software-factory/knowledge-base";

import type { Runs } from "./figures.ts";

export const TURNS = 3;

export type Kept = {
  command: string;
  setup: string;
  // The folder it runs in, from the repository's top.
  in: string;
  before: string;
  card: string;
  promise: number;
  runs: Runs;
};

export type Place = {
  top: string;
  factory: string;
  folder: string;
  in: string;
};

export const git = (folder: string, args: string[]): string =>
  execFileSync(GIT, ["-C", folder, ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();

// The product's code: everything but Kobble's own files and the docs.
export function productCode(place: Place): string[] {
  const own = relative(place.top, place.factory).replaceAll("\\", "/");
  return [
    "--",
    ":(top)",
    `:(top,exclude)${own}`,
    ":(top,exclude)docs",
    ":(top,exclude,glob)**/*.md",
  ];
}

export function unchangedSince(place: Place, commit: string): boolean {
  try {
    git(place.top, ["diff", "--quiet", commit, ...productCode(place)]);
    return (
      git(place.top, ["status", "--porcelain", ...productCode(place)]) === ""
    );
  } catch {
    return false;
  }
}

export const done = (kept: Kept) => kept.runs.card.length >= TURNS;

export const keyOf = (one: { command: string; setup: string; in: string }) =>
  JSON.stringify([one.command, one.setup, one.in]);

export function readKept(file: string): Kept[] {
  try {
    return JSON.parse(readFileSync(file, "utf8")) as Kept[];
  } catch {
    return [];
  }
}

export function keep(file: string, one: Kept): void {
  const others = readKept(file).filter((old) => keyOf(old) !== keyOf(one));
  writeFileSync(file, `${JSON.stringify([...others, one], null, 2)}\n`);
}

export const titleOf = (one: Kept) => {
  const where = one.in ? ` in ${one.in}` : "";
  return `\`${one.command}\`${where}`;
};
