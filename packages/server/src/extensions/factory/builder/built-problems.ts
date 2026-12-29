// What a failed check of a built version names, so that the failure on a
// card can be compared with the one without the card's change: the problem
// lines it lists (`- where: what`) and its error line, else its first line
// that says something failed. Folders, ports,
// times and the build's file names are left out, as they differ from run to
// run.

import { stripVTControlCharacters } from "node:util";

import { FAILING } from "./check-report.ts";

export type Problem = {
  // As the check said it.
  line: string;
  // What two runs compare.
  same: string;
};

const LISTED = /^- \S.*?: \S/;
const ERROR = /^\s*(?:Uncaught )?[\w.]*Error\b[^:]*:|^\s*error\b/i;

export function problemsOf(output: string): Problem[] {
  const lines = output.split("\n").map((line) => line.trimEnd());
  // The check's own list is the last one: a build's warnings come before it,
  // under a heading of their own.
  const heading = lines.findLastIndex(
    (line, at) =>
      line.endsWith(":") &&
      !LISTED.test(line) &&
      LISTED.test(lines[at + 1] ?? ""),
  );
  const listed = lines.slice(heading + 1).filter((line) => LISTED.test(line));
  // An error beside the list counts too: the check may have crashed after
  // saying something that reads like a list.
  const error = lines.find((line) => ERROR.test(line))?.trim();
  const said = error ? [...listed, error] : listed;
  const failing = lines.find((line) => FAILING.test(line))?.trim();
  if (said.length === 0 && failing) said.push(failing);
  const problems = new Map(said.map((line) => [steady(line), line]));
  return [...problems].map(([same, line]) => ({ line, same }));
}

const CHANGES: [RegExp, string][] = [
  // A time of day or a date and time.
  [/\b(\d{4}-\d\d-\d\d[T ])?\d\d:\d\d:\d\d(\.\d+)?Z?/g, ""],
  // How long something took.
  [/\b\d+(\.\d+)?\s?(ms|s|seconds?|milliseconds?)\b/g, ""],
  // The port.
  [/(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]):\d+/g, "$1"],
  [/\bport \d+/gi, "port"],
  // The folders before a file's name.
  [/(file:\/\/)?(?<![\w.:/])\/([^\s/'"():]+\/)+/g, ""],
  // The build's own names and places in its files.
  [/-[\w-]{8}\.(js|css)\b/g, ".$1"],
  [/(\.[cm]?[jt]sx?):\d+(:\d+)?/g, "$1"],
];

const steady = (line: string): string =>
  CHANGES.reduce(
    (text, [found, instead]) => text.replace(found, instead),
    stripVTControlCharacters(line),
  )
    .replace(/\s+/g, " ")
    .trim();
