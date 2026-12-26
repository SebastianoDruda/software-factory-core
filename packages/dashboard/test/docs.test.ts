import assert from "node:assert/strict";
import { test } from "node:test";

import type { DocPart, DocRow } from "../src/api/schemas/docs.ts";
import {
  decisionNumber,
  idOf,
  linkOf,
  partOfAddress,
  partsWithPages,
  readable,
  search,
} from "../src/lib/docs.ts";
import { ordered, pagesIn, treeOf } from "../src/lib/docs-tree.ts";

// How the Docs page arranges what a project's docs/ says.

const row = (
  path: string,
  part: DocPart,
  more: Partial<DocRow> = {},
): DocRow => ({
  path,
  part,
  title: path.split("/").at(-1) ?? path,
  name: null,
  about: "",
  use: null,
  lead: null,
  status: null,
  date: null,
  samples: [],
  order: 1_000_000,
  ...more,
});

const PAGES = [
  row("index", "built"),
  row("explanation/index", "built", { title: "Explanation" }),
  row("explanation/how", "built"),
  row("reference/plugs", "built"),
  row("reference/features/index", "features", { title: "Features" }),
  row("reference/features/factory/index", "features", { title: "Factory" }),
  row("reference/features/factory/merging", "features", {
    title: "Merging a card",
    name: "Merging",
    about: "When does it go into main?",
    order: 2,
  }),
  row("reference/features/factory/board", "features", { order: 1 }),
  row("reference/features/signals/index", "features", {
    title: "Signals",
    order: 0,
  }),
  row("reference/features/signals/sieve", "features"),
  row("decisions/index", "decisions"),
  row("decisions/0009-nine", "decisions", { title: "Nine" }),
  row("decisions/0010-ten", "decisions", { title: "Ten" }),
  row("decisions/first/0001-one", "decisions", { title: "One" }),
];

test("only parts with pages are shown, in the sidebar's order", () => {
  assert.deepEqual(partsWithPages(PAGES), ["features", "built", "decisions"]);
  assert.deepEqual(partsWithPages([]), []);
  const indexes = PAGES.filter((page) => page.path.endsWith("index"));
  assert.ok(partsWithPages(indexes).length > 0);
  const lone = indexes.filter((page) => page.part === "features");
  const decisions = PAGES.filter((page) => page.part === "decisions");
  assert.deepEqual(partsWithPages([...lone, ...decisions]), ["decisions"]);
});

test("a folder with nothing but its index is not in the tree", () => {
  const lone = PAGES.filter(
    (page) =>
      !page.path.startsWith("reference/features/signals/") ||
      page.path.endsWith("index"),
  );
  assert.deepEqual(
    treeOf("features", lone).folders.map((folder) => folder.title),
    ["Factory"],
  );
});

test("a part's tree is its own folder, in the indexes' order", () => {
  const features = treeOf("features", PAGES);
  assert.equal(features.path, "reference/features");
  assert.equal(features.index, "reference/features/index");
  assert.deepEqual(
    features.folders.map((folder) => folder.title),
    ["Signals", "Factory"],
  );
  const factory = features.folders[1];
  assert.deepEqual(
    factory?.files.map((file) => file.title),
    ["Board", "Merging"],
  );
  assert.equal(pagesIn(features), 3);
  assert.deepEqual(ordered(features).slice(0, 2), [
    "reference/features/index",
    "reference/features/signals/index",
  ]);
});

test("How it's built keeps both its folders, without the other parts", () => {
  const built = treeOf("built", PAGES);
  assert.equal(built.index, null);
  assert.deepEqual(
    built.folders.map((folder) => folder.title),
    ["Explanation", "Reference"],
  );
});

test("decisions are newest first, with their number", () => {
  const decisions = treeOf("decisions", PAGES);
  assert.deepEqual(
    decisions.files.map((file) => file.title),
    ["10 Ten", "9 Nine"],
  );
  assert.equal(decisionNumber("decisions/first/0001-one"), 1);
});

test("a link leads inside the docs, outside to the web, or nowhere", () => {
  const from = "reference/features/factory/merging";
  const to = (href: string) => linkOf(from, href, PAGES);
  assert.deepEqual(to("board.md"), {
    to: "/docs/read/reference/features/factory/board",
  });
  assert.deepEqual(to("../index.md#part"), { to: "/docs/features#part" });
  assert.deepEqual(to("../factory/"), {
    to: "/docs/read/reference/features/factory/index",
  });
  assert.deepEqual(to("https://example.com"), {
    out: "https://example.com",
  });
  assert.deepEqual(to("#here"), { to: "#here" });
  assert.equal(to("../../../../README.md"), null);
  assert.equal(to("javascript:alert(1)"), null);
});

test("an address says its part", () => {
  assert.equal(partOfAddress("decisions", PAGES), "decisions");
  assert.equal(
    partOfAddress("read/reference/features/factory/merging", PAGES),
    "features",
  );
  assert.equal(partOfAddress("read/gone", PAGES), null);
  assert.equal(partOfAddress(null, PAGES), "features");
});

test("the page shows the text without what the head says already", () => {
  const text = readable(
    "---\nstatus: accepted\n---\n\n# Title\n\n[Knowledge base](../index.md) · [Reference](index.md)\n\n**Type:** Reference · Answers: what\nis it?\n\n**Use it for:** Presses.\n\n## Rules\n\n<!-- note -->\nText.\n",
  );
  assert.equal(text, "## Rules\n\n\nText.");
});

test("search finds by title and by what a page answers, titles first", () => {
  assert.deepEqual(
    search(PAGES, "main").map((page) => page.path),
    ["reference/features/factory/merging"],
  );
  const found = search(
    [
      row("a", "built", { about: "about nine things" }),
      row("b", "built", { title: "Nine" }),
    ],
    "nine",
  );
  assert.deepEqual(
    found.map((page) => page.path),
    ["b", "a"],
  );
  assert.deepEqual(search(PAGES, "x"), []);
});

test("a heading's address is its words", () => {
  assert.equal(idOf("Good, and not: 2 ways"), "good-and-not-2-ways");
});
