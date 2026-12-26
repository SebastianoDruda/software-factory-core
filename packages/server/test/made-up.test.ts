import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

import { allKits } from "@software-factory/kits";

import { madeUpReport } from "../src/extensions/factory/builder/made-up.ts";

test("the prototype's marker fails in product code, not in prototype, demo and test folders", () => {
  const copy = mkdtempSync(join(tmpdir(), "made-up-"));
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(copy, path)), { recursive: true });
    writeFileSync(join(copy, path), text);
  };
  write(
    "factory/factory.json",
    JSON.stringify({
      name: "Acme",
      about: "made up",
      tracker: "none",
      kits: ["react-web-app"],
      extensions: [],
      products: ["app"],
    }),
  );
  write(
    "app/product.json",
    JSON.stringify({
      id: "app",
      name: "App",
      kind: "react-web-app",
      about: "x",
      users: [],
    }),
  );
  const invented = "// prototype-only\nconst lines = ['Fire in hall 3'];\n";
  const product = "app/src/alarm.ts";
  const kept = [
    "app/prototype/alarm.ts",
    "app/demo/alarm.ts",
    "app/test/alarm.ts",
    "app/src/alarm.test.ts",
    "app/e2e/alarm.ts",
    "app/notes.md",
    "other/alarm.ts",
    "app/src/rules.cjs",
  ];
  for (const file of [product, ...kept]) write(file, invented);
  write("app/src/rules.cjs", "const name = 'prototype-only-through-main';\n");
  const available = { kits: allKits, extensions: [] };

  const said = madeUpReport(copy, available, [
    product,
    ...kept,
    "app/src/gone.ts",
  ]);
  assert.match(said, /- `app\/src\/alarm\.ts:1`/);
  assert.equal(said.match(/^- /gm)?.length, 1);
  assert.equal(madeUpReport(copy, available, kept), "");
});
