// What failed in a red run of checks, small enough to run again alone: the
// test files that failed, the small checks of the whole project that fail on
// the same code, and a part of a check as it is. Kobble runs only these to
// find the card at fault in a red group (merge-culprits.ts) and to see whether
// main fails too (main-fails.ts), and names them on the card. All tests still
// run before every merge.

import { existsSync } from "node:fs";
import { basename, join, relative, resolve, sep } from "node:path";

import {
  type Available,
  FACTORY_FOLDER,
  loadFactory,
  type Product,
} from "@software-factory/core";

import { readFailures } from "../../../checks/test-marks.ts";
import type { Kept } from "./check-report.ts";
import type { Check, CheckOutcome, CheckResult } from "./checks.ts";
import { checkEnvIn } from "./copy-addresses.ts";

// A check kept apart from its copy: folders and files from the copy's top, so
// it can run in another copy, also after a restart.
export type Part = {
  name: string;
  folder: string;
  // With `files`, the command that takes them where `{file}` stands.
  command: string;
  files?: string[];
  // The product's name, when it is known.
  of?: string;
};

export type Failed = {
  parts: Part[];
  // Whether the parts hold all that failed: when not, the whole check is run
  // where that matters (on main).
  complete: boolean;
  // Whether running the parts costs less than running everything again.
  narrow: boolean;
  // In words, for the card and its history ("Dead code: old.ts").
  what: string[];
};

// `timedOut`: only tests that ran out of time made it red. `kept`: the full
// output the report names, written into the copy Bolt mends it in.
export type Red = {
  report: string;
  timedOut?: boolean;
  kept?: Kept[];
} & Failed;

export type FailedOptions = {
  copy: string;
  available: Available;
  // Runs checks in the red copy (checks.ts: runChecks).
  runIn: (folder: string, checks: Check[]) => Promise<CheckOutcome>;
};

const MOST_NAMED = 3;
// What parts the words of a check's output: all that no path holds.
const BETWEEN = /[^\w@./-]+/;

export async function whatFailed(
  options: FailedOptions,
  results: CheckResult[],
): Promise<Failed> {
  const products = productsIn(options);
  const all: Failed = { parts: [], complete: true, narrow: true, what: [] };
  for (const result of results.filter((one) => !one.ok)) {
    const one = await oneFailed(options, products, result);
    all.parts.push(...one.parts);
    all.complete &&= one.complete;
    all.narrow &&= one.narrow;
    all.what.push(...one.what);
  }
  return all;
}

// The parts as checks of this copy. A test file the copy does not have (another
// card's, or one deleted) is left out, and so is a part with none left: a
// runner told to run a missing file fails, which is no failure of this copy.
export function checksOfParts(
  copy: string,
  available: Available,
  parts: Part[],
): Check[] {
  const products = productsIn({ copy, available });
  return parts.flatMap(({ name, folder, command, files, of }) => {
    const here = files?.filter((file) => existsSync(join(copy, file)));
    if (here?.length === 0) return [];
    const product = products.find((one) => one.name === of);
    const quoted = here?.map((file) => `"${join(copy, file)}"`).join(" ");
    const testFile = product?.commands.testFile;
    const check = {
      name,
      folder: join(copy, folder),
      command: quoted ? command.replace("{file}", quoted) : command,
      ...(product ? { env: checkEnvIn(copy, available, [product]) } : {}),
      ...(files && testFile ? { testFile } : {}),
    };
    return [check];
  });
}

function productsIn({ copy, available }: Omit<FailedOptions, "runIn">) {
  const loaded = loadFactory(join(copy, FACTORY_FOLDER), available);
  return "problem" in loaded ? [] : loaded.products;
}

async function oneFailed(
  options: FailedOptions,
  products: Product[],
  result: CheckResult,
): Promise<Failed> {
  const { copy } = options;
  const product = products.find(
    (one) => one.name === (result.product ?? result.name.split(": ")[0]),
  );
  const read = readFailures(result.output);
  const files = testFiles(copy, result.folder, read.tests);
  const tests = testPart(copy, product, files);
  if (tests && read.all)
    return {
      parts: [tests],
      complete: true,
      narrow: true,
      what: [testsSaid(files)],
    };
  // One command that checks everything: what of it fails is not said, so the
  // project's small checks are run on the same code.
  if (result.name !== product?.name) return itself(copy, result, true);
  const small = await smallThatFail(options, product);
  if (!tests && small.length === 0) return itself(copy, result, false);
  return {
    narrow: true,
    parts: [...(tests ? [tests] : []), ...small.map((one) => one.part)],
    complete: named(copy, result).every((file) =>
      [...files, ...small.flatMap((one) => one.files)].includes(file),
    ),
    what: [
      ...(tests ? [testsSaid(files)] : []),
      ...small.map((one) => one.what),
    ],
  };
}

// The check as it is: it is small already, or nothing smaller is known.
function itself(copy: string, result: CheckResult, narrow: boolean): Failed {
  const { name, folder, command, product } = result;
  return {
    parts: [
      {
        name,
        folder: inCopy(copy, folder),
        command,
        ...(product ? { of: product } : {}),
      },
    ],
    complete: true,
    narrow,
    what: [said(name, named(copy, result))],
  };
}

async function smallThatFail(options: FailedOptions, product: Product) {
  const { copy, available } = options;
  const parts: Part[] = (product.commands.quick ?? []).map((one) => ({
    name: `${product.name}: ${one.name}`,
    folder: inCopy(copy, product.folder),
    command: one.command,
    of: product.name,
  }));
  if (parts.length === 0) return [];
  const checks = checksOfParts(copy, available, parts);
  const ran = await options.runIn(copy, checks);
  return (ran.results ?? []).flatMap((result) => {
    const part = parts.find((one) => one.name === result.name);
    if (result.ok || !part) return [];
    const files = named(copy, result);
    return [{ part, files, what: said(part.name, files) }];
  });
}

const inCopy = (copy: string, folder: string) =>
  relative(copy, folder).split(sep).join("/");

// The copy's own files a check's words name, from the copy's top.
function named(copy: string, { folder, output }: CheckResult): string[] {
  const words = output
    .replaceAll(copy + sep, "")
    .split(BETWEEN)
    .filter((word) => word.lastIndexOf(".") > 0);
  const found = words.flatMap((word) => {
    if (word.includes("node_modules")) return [];
    const path = [folder, copy]
      .map((start) => resolve(start, word))
      .find((file) => file.startsWith(copy + sep) && existsSync(file));
    return path ? [inCopy(copy, path)] : [];
  });
  return [...new Set(found)];
}

function testFiles(
  copy: string,
  folder: string,
  tests: { file: string }[],
): string[] {
  const found = tests.flatMap(({ file }) => {
    const path = [folder, copy]
      .map((start) => resolve(start, file))
      .find((one) => existsSync(one));
    return path ? [inCopy(copy, path)] : [];
  });
  return [...new Set(found)];
}

function testPart(
  copy: string,
  product: Product | undefined,
  files: string[],
): Part | null {
  const command = product?.commands.testFile;
  if (!product || !command || files.length === 0) return null;
  return {
    name: `${product.name}: tests that failed`,
    folder: inCopy(copy, product.folder),
    command,
    files,
    of: product.name,
  };
}

const few = (files: string[]) => {
  const names = files.map((file) => basename(file));
  const more = names.length - MOST_NAMED;
  return [
    names.slice(0, MOST_NAMED).join(", "),
    ...(more > 0 ? [`and ${String(more)} more`] : []),
  ].join(" ");
};

const testsSaid = (files: string[]) => `Tests: ${few(files)}`;

// "Kobble's server: dead code" and its files: "Dead code: old.ts".
function said(name: string, files: string[]): string {
  const [, ...rest] = name.split(": ");
  const own = rest.join(": ");
  const label = own ? own.charAt(0).toUpperCase() + own.slice(1) : name;
  return files.length > 0 ? `${label}: ${few(files)}` : label;
}
