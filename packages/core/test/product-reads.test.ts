import assert from "node:assert/strict";
import { test } from "node:test";

import { nearTests, productReads, readOf } from "../src/index.ts";

// What a product reads outside its own folder, found by its files' words.

const PROJECT: Record<string, string> = {
  "package.json": `{ "name": "shop" }`,
  "server/package.json": `{ "name": "server" }`,
  "server/codes.json": `["sold_out"]`,
  "server/days/busy.json": `{}`,
  "server/src/languages.ts": `export const languages = ["en"];`,
  "server/src/web.ts": `const page = new URL("../../app/dist/", import.meta.url);
const root = join("..", "app");`,
  "app/package.json": `{ "name": "app" }`,
  "app/package-lock.json": `{ "link": "../server/src/web.ts" }`,
  "app/tsconfig.json": `{ "extends": "../tsconfig.json" }`,
  "tsconfig.json": `{}`,
  "app/test/words.test.ts": `readFileSync(resolve(import.meta.dirname, "../../server/codes.json"), "utf8");`,
  "app/test/days.test.ts": `const folder = join(process.cwd(), "..", "server", "days");`,
  "app/test/languages.test.ts": `import type { Languages } from "../../server/src/languages";`,
  "app/test/own.test.ts": `readFileSync(join(import.meta.dirname, "../package.json"));
import "../../gone/file.ts";`,
  "app/src/price.ts": `import { price } from "@shop/prices";`,
  "prices/package.json": `{ "name": "@shop/prices", "exports": "./src/index.ts" }`,
  "prices/src/index.ts": `export const price = 1;`,
};

const tree = (more: Record<string, string> = {}) => {
  const files = { ...PROJECT, ...more };
  return {
    files: Object.keys(files),
    read: (file: string) => {
      const text = files[file];
      assert.ok(text !== undefined, `read a file that is gone: ${file}`);
      return text;
    },
  };
};
const reads = (changed: string[] = []) =>
  productReads(tree(), ["app", "server"], changed);

test("a file read by its path, a folder, a type and a package are found", () => {
  assert.deepEqual(
    new Map(
      reads()
        .get("app")!
        .map(({ path, by }) => [path, by]),
    ),
    new Map([
      ["tsconfig.json", "tsconfig.json"],
      ["server/codes.json", "test/words.test.ts"],
      ["server/days", "test/days.test.ts"],
      ["server/src/languages.ts", "test/languages.test.ts"],
      ["prices", "src/price.ts"],
    ]),
  );
});

test("a whole product is no file another is checked with", () => {
  assert.deepEqual(reads().get("server"), []);
});

test("a changed file is found in what is read, also when it was taken away", () => {
  const app = (changed: string) =>
    readOf(reads([changed]).get("app")!, [changed]);
  assert.deepEqual(app("server/days/busy.json"), {
    path: "server/days/busy.json",
    by: "test/days.test.ts",
  });
  assert.equal(app("gone/file.ts")?.by, "test/own.test.ts");
  assert.equal(app("server/src/web.ts"), undefined);
  // Not a folder that only starts with the same letters.
  assert.equal(app("server/days-off.json"), undefined);
});

test("the tests that name a changed file, or its folder, are near it", () => {
  const near = (file: string, more?: Record<string, string>) =>
    nearTests(tree(more), [file]);
  assert.deepEqual(near("server/codes.json"), ["app/test/words.test.ts"]);
  assert.deepEqual(near("server/days/busy.json"), ["app/test/days.test.ts"]);
  // Named only for its types: the type check sees it.
  assert.deepEqual(near("server/src/languages.ts"), []);
  // A folder further up says too little about which tests are near.
  const deeper = { "server/days/more/quiet.json": "{}" };
  assert.deepEqual(near("server/days/more/quiet.json", deeper), []);
});
