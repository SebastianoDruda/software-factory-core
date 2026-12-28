// A project's files, as git knows them: the committed ones and the new ones
// it does not leave out. What the tests near a change and what a product
// reads outside its folder are looked for in.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

import {
  type Product,
  productReads,
  type Read,
  readOf,
  type Tree,
} from "@software-factory/core";
import { GIT } from "@software-factory/knowledge-base";

import { passedOver } from "./log/passed-over.ts";

export function treeOf(project: string): Tree {
  const files = execFileSync(
    GIT,
    [
      "-C",
      project,
      "ls-files",
      "-z",
      "--cached",
      "--others",
      "--exclude-standard",
    ],
    {
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    },
  )
    .split("\0")
    .filter(Boolean)
    .filter((file) => existsSync(join(project, file)));
  return { files, read: (file) => readFileSync(join(project, file), "utf8") };
}

export type Reads = {
  // The files and folders outside its own that a product reads.
  paths: string[];
  // The changed one among them, and the product's file that reads it.
  changed: Read | undefined;
};

// What each product reads outside its folder, by its id. Without git's list
// of files nothing is found: then a product is checked as its settings say.
export function readsOf(
  project: string,
  products: Product[],
  changed: string[],
): (product: Product) => Reads {
  const within = (folder: string) =>
    relative(project, folder).split(sep).join("/");
  let all = new Map<string, Read[]>();
  try {
    // A product that is the whole project has nothing outside it.
    const folders = products.map(({ folder }) => within(folder));
    all = productReads(treeOf(project), folders.filter(Boolean), changed);
  } catch (error) {
    passedOver("What the products read outside their folders was not found")(
      error,
    );
  }
  return (product) => {
    const reads = all.get(within(product.folder)) ?? [];
    return {
      paths: reads.map(({ path }) => resolve(project, path)),
      changed: readOf(reads, changed),
    };
  };
}

// Why a product is checked for a change outside its folder.
export const becauseItReads = ({ path, by }: Read): string =>
  `${by} reads ${path}, which changed`;
