// The open project's docs/, read anew on every request, so a changed file
// shows without a restart. Only Markdown inside docs/ is ever read, also
// when a link in it points elsewhere.

import {
  existsSync,
  readdirSync,
  readFileSync,
  realpathSync,
  statSync,
} from "node:fs";
import { join, sep } from "node:path";

import {
  designOf,
  designRoots,
  DOCS_FOLDER,
  type DocPart,
  FACTORY_FOLDER,
  partOfDoc,
  readCompany,
} from "@software-factory/core";

import { NotFound } from "../refused.ts";
import { listed, pageWords, type PageWords } from "./page-words.ts";

export type DocRow = PageWords & {
  // Its path in docs/, without ".md".
  path: string;
  // The words its folder's index lists it with.
  name: string | null;
  part: DocPart;
  // Its place in the list of the nearest index that lists it.
  order: number;
};

export type DocsList = {
  pages: DocRow[];
  // These are Kobble's own docs: their examples can be drawn as the real
  // parts. Another project's show as code.
  drawn: boolean;
};

const UNLISTED = 1_000_000;

export function docsList(project: string): DocsList {
  const root = docsRoot(project);
  const files = root ? markdownIn(root, root, new Set()) : [];
  const roots = designRoots(designPages(project));
  const texts = new Map(
    files.map(({ path, file }) => [path, readFileSync(file, "utf8")]),
  );
  const places = placesIn(texts);
  const pages = [...texts].map(([path, text]) => {
    const words = pageWords(text, path);
    const part = partOfDoc(path, roots);
    return {
      ...words,
      samples: part === "design" ? words.samples : [],
      path,
      name: places.get(path)?.name ?? null,
      part,
      order: places.get(path)?.order ?? UNLISTED,
    };
  });
  return { pages, drawn: isKobble(project) };
}

export function docsPage(
  project: string,
  path: string,
): { path: string; markdown: string } {
  const root = docsRoot(project);
  const file = root ? join(root, `${path}.md`) : null;
  const real = file && !path.includes("\0") ? inside(root ?? "", file) : null;
  if (!path || !real || !statSync(real).isFile())
    throw new NotFound("That page is not in the docs.");
  return { path, markdown: readFileSync(real, "utf8") };
}

function docsRoot(project: string): string | null {
  const root = join(project, DOCS_FOLDER);
  return existsSync(root) ? realpathSync(root) : null;
}

// The file's real place, when it is there and inside docs/.
function inside(root: string, file: string): string | null {
  if (!existsSync(file)) return null;
  const real = realpathSync(file);
  return real.startsWith(root + sep) && /\.md$/i.test(real) ? real : null;
}

function markdownIn(
  root: string,
  folder: string,
  seen: Set<string>,
): { path: string; file: string }[] {
  seen.add(realpathSync(folder));
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith(".") || entry.name === "node_modules") return [];
    const full = join(folder, entry.name);
    if (!existsSync(full)) return [];
    if (statSync(full).isDirectory()) {
      const real = realpathSync(full);
      const followed = real.startsWith(root + sep) && !seen.has(real);
      return followed ? markdownIn(root, full, seen) : [];
    }
    if (!entry.name.endsWith(".md") || !inside(root, full)) return [];
    const path = full.slice(root.length + 1, -".md".length);
    return [{ path: path.split(sep).join("/"), file: full }];
  });
}

// Each page's place and short name, from the indexes: the nearest index that
// lists a page says, so the deepest are read first.
function placesIn(
  texts: Map<string, string>,
): Map<string, { order: number; name: string }> {
  const places = new Map<string, { order: number; name: string }>();
  const indexes = [...texts.keys()]
    .filter((path) => /(^|\/)index$/.test(path))
    .sort((a, b) => b.split("/").length - a.split("/").length);
  for (const index of indexes) {
    const folder = index.split("/").slice(0, -1).join("/");
    listed(texts.get(index) ?? "", folder).forEach(({ path, name }, order) => {
      if (!places.has(path)) places.set(path, { order, name });
    });
  }
  return places;
}

function designPages(project: string): string[] {
  const read = readCompany(join(project, FACTORY_FOLDER, "factory.json"));
  return designOf(project, "company" in read ? read.company : {}).pages;
}

// Kobble's own project, by the name its repository's package.json has.
function isKobble(project: string): boolean {
  try {
    const text = readFileSync(join(project, "package.json"), "utf8");
    const read = JSON.parse(text) as { name?: unknown };
    return read.name === "software-factory-core";
  } catch {
    return false;
  }
}
