// The real screens Doodle is told about before it draws one.

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { doodleSeesProduct } from "../src/extensions/explorations/product-picture.ts";

test("Doodle is told the pictures of the last cards, the newest first, each with its caption", () => {
  const project = mkdtempSync(join(tmpdir(), "screens-"));
  const runs = join(project, "factory", "runs");
  try {
    const seen = () => doodleSeesProduct(join(project, "factory"), project);
    assert.doesNotMatch(seen(), /What the app looks like/);
    mkdirSync(runs, { recursive: true });
    for (const name of [
      "issue-9-orders.png",
      "issue-12-today.png",
      "issue-12-phone.png",
      "notes.png",
    ])
      writeFileSync(join(runs, name), "a picture");
    writeFileSync(
      join(runs, "issue-9.md"),
      "# Orders\n\n![All orders](issue-9-orders.png)\n",
    );
    // One without a caption goes by the card's title; one that is gone, from
    // elsewhere or of no card is not named.
    writeFileSync(
      join(runs, "issue-12.md"),
      "# Today is calmer\n\n![Today, on a computer](issue-12-today.png) ![Gone](issue-12-gone.png) ![Else](https://example.com/a.png)",
    );
    assert.match(
      seen(),
      /- factory\/runs\/issue-12-phone\.png: Today is calmer\n- factory\/runs\/issue-12-today\.png: Today, on a computer\n- factory\/runs\/issue-9-orders\.png: All orders/,
    );
    assert.doesNotMatch(seen(), /gone\.png|example\.com|notes\.png/);
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
});
