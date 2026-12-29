// What names another product in a working copy reaches the copy's own one:
// the test settings (`checkEnv`) with "{port:<id>}" and the like filled in,
// and the usual local address of a product in the copy's settings files
// written as the copy's. The owner's files are never touched.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import {
  type Available,
  FACTORY_FOLDER,
  loadFactory,
  type Product,
  settingsFromExamples,
} from "@software-factory/core";

import { checkEnvOf, envOfCopy } from "./copy-env.ts";
import { movedPorts } from "./copy-ports.ts";
import { copyParts } from "./copy-servers.ts";

// What a check of these products in the copy is told.
export function checkEnvIn(
  copy: string,
  available: Available,
  products: Pick<Product, "folder" | "checkEnv">[],
): Record<string, string> {
  return envOfCopy(
    copy,
    products.map(checkEnvOf),
    undefined,
    copyParts(copy, available),
  );
}

// What the builder's session in the copy is told: the copy's place and
// every product's settings, for the tests it runs itself.
export function sessionEnvOf(
  copy: string,
  available: Available,
): Record<string, string> {
  const loaded = loadFactory(join(copy, FACTORY_FOLDER), available);
  return checkEnvIn(
    copy,
    available,
    "problem" in loaded ? [] : loaded.products,
  );
}

// An address on this computer with its port. Outside addresses and bare
// numbers are left as they are.
const LOCAL = /(?<![\w.-])(localhost|127\.0\.0\.1):(\d+)/gi;

// The copy's settings files, made from the examples where missing, with each
// product's usual local address written as the copy's: a program that reads
// the file then reaches the copy's product, not the owner's. Running it again
// changes nothing more.
export function settingsForCopy(copy: string, available: Available): void {
  const files = settingsFromExamples(copy);
  const moved = movedPorts(
    copyParts(copy, available, { written: true }),
    copyParts(copy, available),
    join(copy, FACTORY_FOLDER),
  );
  for (const file of files) pointAt(copy, file, moved);
}

function pointAt(copy: string, file: string, moved: Map<string, string>): void {
  const path = join(copy, file);
  const ports = new Set<string>();
  const swapped = (line: string) =>
    line.trimStart().startsWith("#")
      ? line
      : line.replace(LOCAL, (address, host: string, port: string) => {
          const to = moved.get(port);
          if (!to || to === port) return address;
          ports.add(`${port} to ${to}`);
          return `${host}:${to}`;
        });
  const after = readFileSync(path, "utf8").split("\n").map(swapped).join("\n");
  if (ports.size === 0) return;
  writeFileSync(path, after);
  // Ports only: the file's values may be secrets.
  process.stderr.write(
    `The working copy ${copy}: ${file} now names the copy's own products (port ${[...ports].join(", ")}).\n`,
  );
}
