// What Doodle works from (card #985): Kobble's files, a project's own over
// them, and which of Kobble's tools goes by which name.

import assert from "node:assert/strict";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  doodleFiles,
  doodleInstructionFiles,
  ownPagesNow,
} from "../src/extensions/explorations/doodle-files.ts";

test("Doodle reads how it works first, its tools last, and Kobble's tool names", () => {
  const names = doodleFiles("/nowhere").map((file) => file.name);
  assert.equal(names[0], "SKILL.md");
  assert.equal(names.at(-1), "tools.md");
  assert.ok(names.includes("docs/in-kobble.md"));
  assert.ok(names.includes("cards/receipts.html"));
  const text = doodleInstructionFiles("/nowhere");
  assert.match(text, /\*\*run the app\*\* is run_app/);
  assert.match(text, /<!-- SKILL\.md -->/);
});

test("an example card is named with what it is for, and lies where Doodle can open it", () => {
  const factory = mkdtempSync(join(tmpdir(), "doodle-cards-"));
  try {
    mkdirSync(join(factory, "doodle", "cards"), { recursive: true });
    writeFileSync(
      join(factory, "doodle", "cards", "ours.html"),
      "<!-- The till,\n     as ours looks. -->\n<p>Sourdough</p>",
    );
    writeFileSync(join(factory, "doodle", "cards", "bare.md"), "Just words.");
    const text = doodleInstructionFiles(factory);
    const folder = join(factory, "scratch", "guides", "doodle", "cards");
    for (const [name, inside] of [
      ["ours.html", /Sourdough/],
      ["receipts.html", /class="till"/],
      ["running-app.md", /run_app/],
    ] as const) {
      assert.ok(text.includes(`\`${join(folder, name)}\``), name);
      assert.match(readFileSync(join(folder, name), "utf8"), inside);
    }
    assert.match(text, /ours\.html`: The till, as ours looks\./);
    assert.match(text, /bare\.md`\n/);
    assert.doesNotMatch(text, /Sourdough|class="till"|Just words/);
    // Nor at every turn of a talk under way.
    assert.deepEqual(ownPagesNow(factory), []);
  } finally {
    rmSync(factory, { recursive: true, force: true });
  }
});

test("a project's file of the same name replaces Kobble's, and its new file is added", () => {
  const factory = mkdtempSync(join(tmpdir(), "doodle-"));
  try {
    mkdirSync(join(factory, "doodle", "docs"), { recursive: true });
    writeFileSync(join(factory, "doodle", "docs", "our-way.md"), "Draw green.");
    writeFileSync(join(factory, "doodle", "docs", "shops.md"), "About shops.");
    const files = doodleFiles(factory);
    const mine = files.filter((file) => file.own).map((file) => file.name);
    assert.deepEqual(mine, ["docs/our-way.md", "docs/shops.md"]);
    assert.match(doodleInstructionFiles(factory), /Draw green\./);
    // A talk under way gets them too, as they are now.
    assert.match(ownPagesNow(factory).join("\n"), /Draw green\./);
    assert.deepEqual(ownPagesNow("/nowhere"), []);
  } finally {
    rmSync(factory, { recursive: true, force: true });
  }
});

test("Doodle has what the project's kits suggest for later, and where its products are", () => {
  const project = mkdtempSync(join(tmpdir(), "doodle-kits-"));
  const write = (file: string, text: string) => {
    mkdirSync(join(project, file, ".."), { recursive: true });
    writeFileSync(join(project, file), text);
  };
  try {
    const factory = join(project, "factory");
    const products = ["packages/shop"];
    write(
      "factory/factory.json",
      JSON.stringify({ name: "Acme", about: "made up", products }),
    );
    write(
      "packages/shop/product.json",
      JSON.stringify({
        id: "shop",
        name: "Shop",
        kind: "react-web-app",
        about: "x",
        users: [],
      }),
    );
    const text = doodleInstructionFiles(factory);
    assert.match(text, /## Shop \(`packages\/shop`, React web app\)/);
    assert.match(text, /React web app: what many products need later/);
    assert.match(text, /better-auth/);
    assert.doesNotMatch(
      doodleInstructionFiles("/nowhere"),
      /what their kits suggest/,
    );
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
});

test("Doodle is given what each product already says it uses, read afresh", () => {
  const project = mkdtempSync(join(tmpdir(), "doodle-uses-"));
  const write = (file: string, text: string) => {
    mkdirSync(join(project, file, ".."), { recursive: true });
    writeFileSync(join(project, file), text);
  };
  try {
    const factory = join(project, "factory");
    write(
      "factory/factory.json",
      JSON.stringify({
        name: "Acme",
        about: "made up",
        products: ["shop", "orders"],
      }),
    );
    for (const [id, kind] of [
      ["shop", "react-web-app"],
      ["orders", "nestjs-backend"],
    ])
      write(
        `${id}/product.json`,
        JSON.stringify({ id, name: id, kind, about: "x", users: [] }),
      );
    write(
      "shop/package.json",
      JSON.stringify({
        dependencies: { react: "19" },
        devDependencies: { vitest: "4" },
      }),
    );
    write(
      "orders/BLUEPRINT.md",
      "# Orders\n\n## Sign-in\n\nStaff use Clerk.\n",
    );
    const text = doodleInstructionFiles(factory);
    assert.match(text, /## shop \(`shop`, React web app\)/);
    assert.match(text, /package\.json depends on: react\./);
    assert.doesNotMatch(text, /vitest/);
    // A part with another heading is only named, with where to open it.
    assert.match(
      text,
      /`orders\/BLUEPRINT\.md`[\s\S]*open it[^\n]*: Sign-in\./,
    );
    assert.doesNotMatch(text, /Staff use Clerk/);
    write(
      "orders/BLUEPRINT.md",
      [
        "# Orders",
        "Takes the orders.",
        "## Layout",
        "```",
        "## not a heading",
        "```",
        "## What must always work",
        "- A customer can order.",
        "## Libraries",
        "| Sign-in | Clerk |",
        "## Where it differs",
        "Nothing.",
      ].join("\n\n"),
    );
    const brief = doodleInstructionFiles(factory);
    assert.match(brief, /Takes the orders\./);
    assert.match(
      brief,
      /#### What must always work\n\n- A customer can order\./,
    );
    assert.match(brief, /#### Libraries\n\n\| Sign-in \| Clerk \|/);
    assert.match(brief, /: Layout, Where it differs\./);
    assert.doesNotMatch(brief, /not a heading|Nothing\./);
    write("orders/BLUEPRINT.md", "# Orders\n\nStaff use Auth0.\n");
    assert.match(doodleInstructionFiles(factory), /Staff use Auth0\./);

    // Of the pages it links to, the same parts, within one limit.
    write(
      "orders/BLUEPRINT.md",
      "# Orders\n\n[a](parts/a.md) [b](parts/b.md)\n",
    );
    write(
      "orders/parts/a.md",
      "# A\n\nNot the opening.\n\n## Screens\n\n## Libraries\n\nClerk.\n",
    );
    write("orders/parts/b.md", `## Libraries\n\n${"long ".repeat(3000)}`);
    const linked = doodleInstructionFiles(factory);
    assert.match(
      linked,
      /Its linked `orders\/parts\/a\.md`:\n\n#### Libraries\n\nClerk\.[\s\S]*: Screens\./,
    );
    assert.doesNotMatch(linked, /Not the opening/);
    assert.match(linked, /Cut here: read `orders\/parts\/b\.md` for the rest/);
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
});
