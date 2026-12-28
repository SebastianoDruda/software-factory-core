// How a knowledge base's folders are named. By topic, the six names Kobble's
// Docs page shows, so a page's place on the screen is its folder:
// design/, features/, built/, guides/, decisions/, lessons/ (and sources/).
// By kind is the layout from before (tutorials/, how-to/, reference/,
// explanation/): it stays allowed until the project moves its pages, and
// `newPlace` says where each one goes.

import { posix } from "node:path";

export type Layout = "topics" | "kinds";

// The page kinds ("**Type:**") each folder holds, by layout. An index.md is
// always "Index", and decisions/ and sources/ have rules of their own.
export const FOLDER_KINDS: Record<Layout, Record<string, string[]>> = {
  topics: {
    design: ["Reference"],
    features: ["Reference"],
    built: ["Explanation", "Reference"],
    guides: ["How-to", "Tutorial"],
    lessons: ["Reference"],
  },
  kinds: {
    tutorials: ["Tutorial"],
    "how-to": ["How-to"],
    reference: ["Reference"],
    explanation: ["Explanation"],
  },
};

// The pages every knowledge base keeps, by layout: the index, each section's
// index, and how the knowledge base is kept. design/ comes with the first
// design page: a product without screens has none.
export const SHAPE: Record<Layout, readonly string[]> = {
  topics: [
    "index.md",
    "features/index.md",
    "built/index.md",
    "built/conventions/index.md",
    "guides/index.md",
    "guides/maintain-the-knowledge-base.md",
    "decisions/index.md",
    "lessons/index.md",
  ],
  kinds: [
    "index.md",
    "tutorials/index.md",
    "how-to/index.md",
    "how-to/maintain-the-knowledge-base.md",
    "reference/index.md",
    "reference/features/index.md",
    "reference/conventions/index.md",
    "reference/lessons/index.md",
    "explanation/index.md",
    "decisions/index.md",
  ],
};

const MOVED = ["built/index.md", "guides/index.md"];

// The layout of a knowledge base, from its pages' paths inside it. One that
// has moved stays "topics" when a page turns up in an old folder, so the
// checks name that page and not all the others.
export function layoutOf(inside: Iterable<string>): Layout {
  const pages = [...inside];
  if (pages.some((page) => MOVED.includes(page))) return "topics";
  const old = pages.some((page) =>
    Object.hasOwn(FOLDER_KINDS.kinds, page.split("/")[0] ?? ""),
  );
  return old ? "kinds" : "topics";
}

// Old folder to new, the most specific first.
const PLACES: readonly (readonly [string, string])[] = [
  ["reference/ui", "design"],
  ["reference/design", "design"],
  ["reference/brand", "design/brand"],
  ["reference/features", "features"],
  ["reference/lessons", "lessons"],
  ["reference", "built"],
  ["explanation", "built"],
  ["how-to", "guides"],
  ["tutorials", "guides"],
];

// Where a file or folder of the layout by kind goes in the one by topic, by
// its path inside the knowledge base; null when it stays where it is. Two old
// paths can share a new one (both section indexes of built/ and guides/):
// whoever moves them brings the two together.
export function newPlace(inside: string): string | null {
  const path = posix.normalize(inside);
  for (const [from, to] of PLACES) {
    if (path === from) return to;
    if (path.startsWith(`${from}/`)) return to + path.slice(from.length);
  }
  return null;
}
