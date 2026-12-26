// Which part of Kobble's Docs page a page of a project's docs/ belongs to.
// Every project's knowledge base has the same shape, so this one small list
// says it for all of them; Design follows `design` in factory.json, and a
// folder that is in none goes under How it's built, so nothing is hidden.

export const DOC_PARTS = [
  "design",
  "features",
  "built",
  "guides",
  "decisions",
  "lessons",
] as const;

export type DocPart = (typeof DOC_PARTS)[number];

const FOLDERS: [string, DocPart][] = [
  ["reference/features", "features"],
  ["reference/lessons", "lessons"],
  ["how-to", "guides"],
  ["tutorials", "guides"],
  ["decisions", "decisions"],
];

const USUAL_DESIGN = "reference/ui";
const DESIGN_FOLDERS = new Set(["ui", "brand", "design"]);

// The folders (or single pages) of docs/ that hold the design pages, without
// "docs/" and ".md", from the design pages' paths from the project's root.
export function designRoots(pages: readonly string[]): string[] {
  const roots = pages.flatMap((page) => {
    const inside = /^docs\/(.+)\.mdx?$/i.exec(page)?.[1];
    if (!inside) return [];
    const parts = inside.split("/");
    if (parts.at(-1) === "index") return [parts.slice(0, -1).join("/")];
    const folder = parts.findIndex((part) => DESIGN_FOLDERS.has(part));
    return [parts.slice(0, folder + 1).join("/") || inside];
  });
  return roots.length > 0 ? [...new Set(roots)] : [USUAL_DESIGN];
}

const within = (path: string, root: string) =>
  path === root || path.startsWith(`${root}/`);

// The part of a page, by its path in docs/ without ".md".
export function partOfDoc(path: string, roots: readonly string[]): DocPart {
  if (roots.some((root) => root && within(path, root))) return "design";
  const found = FOLDERS.find(([folder]) => within(path, folder));
  return found?.[1] ?? "built";
}
