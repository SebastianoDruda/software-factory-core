import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { pretendClaude, project, settled, setUp } from "./builder-stage.ts";
import { proven } from "./check-stage.ts";
import { available, copyWithShop } from "./copy-with-shop.ts";
import { aCard, merging } from "./merge-stage.ts";
import { found } from "./pretend-finish.ts";
import { isBuild, isTry } from "./step-prompts.ts";
import { copyParts } from "../src/extensions/factory/builder/copy-servers.ts";

// A product with a built version (`tryBuilt`): a card that changes it has
// that version checked before anybody tries it.

async function walk(when: string[] | undefined, red: (n: number) => boolean) {
  const { copy, folder } = await project(
    {},
    { tryBuilt: { check: "check-built", ...(when ? { when } : {}) } },
  );
  const kept = aCard();
  const order: string[] = [];
  const builds: string[] = [];
  let checked = 0;
  const { claude } = pretendClaude((options) => {
    if (isBuild(options.prompt)) {
      order.push("build");
      builds.push(options.prompt);
      writeFileSync(
        join(options.cwd, "app", "HELLO.md"),
        `Hello ${String(builds.length)}`,
      );
      return "Done.\nSTATUS: done";
    }
    if (isTry(options.prompt)) {
      order.push("try");
      return found({ promises: [proven("It greets.")] });
    }
    return "Done.\nSTATUS: done";
  });
  const { work } = setUp(kept, claude, copy, [], 1, {
    codeHost: merging(folder).codeHost,
    mergeOnGreen: () => true,
    shell: (_cwd, command) => {
      if (command !== "check-built")
        return Promise.resolve({ ok: true, output: "" });
      order.push("check");
      return Promise.resolve(
        red(++checked)
          ? { ok: false, output: "- the card with buttons: stopped" }
          : { ok: true, output: "" },
      );
    },
  });
  work.switch("build", true, "by the test");
  await settled(work);
  return { card: kept.get(2), order, builds };
}

test("a broken built version goes back to Build before anybody tries it", async () => {
  const { card, order, builds } = await walk(undefined, (n) => n === 1);
  assert.deepEqual(order, ["build", "check", "build", "check", "try"]);
  assert.match(builds[1] ?? "", /The built version of App does not work/);
  assert.match(builds[1] ?? "", /the card with buttons: stopped/);
  assert.equal(card?.stage, "done");
});

test("a card that does not touch what gets built is not held up", async () => {
  const { order } = await walk(["elsewhere"], () => true);
  assert.deepEqual(order, ["build", "try"]);
});

test("the built version's settings are only there when it is tried", () => {
  const copy = copyWithShop();
  const built = [{ id: "shop", tryBuilt: { env: { SERVE_BUILT: "1" } } }];
  assert.equal(copyParts(copy, available)[0]?.env?.SERVE_BUILT, undefined);
  assert.equal(copyParts(copy, available, { built })[0]?.env?.SERVE_BUILT, "1");
});
