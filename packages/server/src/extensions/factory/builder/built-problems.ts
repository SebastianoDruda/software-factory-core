// What a failed check of a built version names, so that the failure on a
// card can be compared with the one without the card's change: the problem
// lines it lists (`- where: what`), else its error line. Folders, ports,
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
  const listed = lines.filter((line) => LISTED.test(line));
  const error =
    lines.find((line) => ERROR.test(line)) ??
    lines.find((line) => FAILING.test(line));
  const failed = error ? [error.trim()] : [];
  const said = listed.length > 0 ? listed : failed;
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
