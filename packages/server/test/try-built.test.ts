import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  available as kits,
  pretendBoard,
  pretendClaude,
  project,
  settled,
  setUp,
} from "./builder-stage.ts";
import { proven } from "./check-stage.ts";
import { available, copyWithShop } from "./copy-with-shop.ts";
import { aCard, merging } from "./merge-stage.ts";
import { found } from "./pretend-finish.ts";
import { isBuild, isTry } from "./step-prompts.ts";
import { problemsOf } from "../src/extensions/factory/builder/built-problems.ts";
import { copyParts } from "../src/extensions/factory/builder/copy-servers.ts";
import {
  builtToTry,
  checkBuilt,
} from "../src/extensions/factory/builder/try-built.ts";

// A product with a built version (`tryBuilt`): a card that changes it has
// that version checked before anybody tries it.

const PASSED = { ok: true, output: "" };
const failing = (...lines: string[]) => ({
  ok: false,
  output: [
    "The built page does not work:",
    ...lines.map((line) => "- " + line),
    "",
  ].join("\n"),
});
const BUTTONS = "the card with buttons: stopped";
const PHONE = "the marketplace on a phone: scrolls sideways";

// What the check says: on a card's copy (the n-th run there) and on main,
// without the card's change.
type Checks = {
  card: (n: number) => { ok: boolean; output: string };
  main?: () => { ok: boolean; output: string };
};

// Each walk keeps what main said in a folder of its own: two tests' projects
// can have the same commit.
const ownMainChecks = () => {
  process.env.KOBBLE_MAIN_CHECKS = mkdtempSync(join(tmpdir(), "built-main-"));
};

const onMain = (folder: string) => folder.includes("kobble-main-");

async function walk(
  when: string[] | undefined,
  checks: Checks,
  numbers: number[] = [],
) {
  ownMainChecks();
  const { copy, folder } = await project(
    {},
    { tryBuilt: { check: "check-built", ...(when ? { when } : {}) } },
  );
  const kept = aCard(...numbers);
  const order: string[] = [];
  const builds: string[] = [];
  const tries: string[] = [];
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
      tries.push(options.prompt);
      return found({ promises: [proven("It greets.")] });
    }
    return "Done.\nSTATUS: done";
  });
  const { work } = setUp(kept, claude, copy, [], 1, {
    codeHost: merging(folder).codeHost,
    mergeOnGreen: () => numbers.length === 0,
    shell: (cwd, command) => {
      if (command !== "check-built") return Promise.resolve(PASSED);
      order.push(onMain(cwd) ? "main" : "check");
      return Promise.resolve(
        onMain(cwd) ? (checks.main?.() ?? PASSED) : checks.card(++checked),
      );
    },
  });
  work.switch("build", true, "by the test");
  await settled(work);
  const tickets = [...kept.values()].filter(
    (one) => one.title === "Main fails the built App",
  );
  return { card: kept.get(2), order, builds, tries, tickets };
}

test("a broken built version goes back to Build before anybody tries it", async () => {
  const { card, order, builds, tickets } = await walk(undefined, {
    card: (n) => (n <= 2 ? failing(BUTTONS) : PASSED),
  });
  assert.deepEqual(order, [
    "build",
    "check",
    "check",
    "main",
    "build",
    "check",
    "try",
  ]);
  assert.match(builds[1] ?? "", /The built version of App does not work/);
  assert.match(builds[1] ?? "", /the card with buttons: stopped/);
  assert.equal(tickets.length, 0);
  assert.equal(card?.stage, "done");
});

test("a check that fails once and then passes sends nothing back", async () => {
  const { order } = await walk(undefined, {
    card: (n) => (n === 1 ? failing(BUTTONS) : PASSED),
  });
  assert.deepEqual(order, ["build", "check", "check", "try"]);
});

test("what fails without the card's change too does not send it back, and the owner is told once", async () => {
  const { order, tries, tickets, card } = await walk(undefined, {
    card: () => failing(BUTTONS),
    main: () => failing(BUTTONS),
  });
  assert.deepEqual(order, ["build", "check", "check", "main", "try"]);
  assert.match(tries[0] ?? "", /## Not this card's[^]*the card with buttons/);
  assert.equal(tickets.length, 1);
  assert.match(tickets[0]?.body ?? "", /the card with buttons: stopped/);
  assert.match(tickets[0]?.body ?? "", /main, or this computer/);
  assert.equal(card?.stage, "done");
});

test("two cards with the same outside cause share one run and one card for the owner", async () => {
  const { order, tickets } = await walk(
    undefined,
    { card: () => failing(BUTTONS), main: () => failing(BUTTONS) },
    [2, 3],
  );
  assert.equal(order.filter((one) => one === "main").length, 1);
  assert.equal(order.filter((one) => one === "build").length, 2);
  assert.equal(tickets.length, 1);
  assert.equal(tickets[0]?.comments.length, 1);
});

test("a problem of the card's own goes back to Build alone", async () => {
  const { builds } = await walk(undefined, {
    card: (n) => (n <= 2 ? failing(BUTTONS, PHONE) : PASSED),
    main: () => failing(BUTTONS),
  });
  const report = builds[1] ?? "";
  const [own, others] = report.split("they are not this card's");
  assert.match(own ?? "", /scrolls sideways/);
  assert.doesNotMatch(own ?? "", /the card with buttons/);
  assert.match(others ?? "", /the card with buttons/);
});

test("a main that cannot be checked leaves the failure with the card", async () => {
  const { order, builds } = await walk(undefined, {
    card: (n) => (n <= 2 ? failing(BUTTONS) : PASSED),
    main: () => {
      throw new Error("no browser there");
    },
  });
  assert.equal(order.filter((one) => one === "build").length, 2);
  assert.match(builds[1] ?? "", /the card with buttons/);
});

test("a pass without the card is not kept: the computer may break later", async () => {
  ownMainChecks();
  const { source } = await project({}, { tryBuilt: { check: "check-built" } });
  const { cards } = pretendBoard(aCard());
  let broken = false;
  let mains = 0;
  const [product] = await builtToTry(source, kits, () =>
    Promise.resolve(["app/HELLO.md"]),
  );
  assert.ok(product);
  const check = () =>
    checkBuilt([product], {
      copy: source,
      available: kits,
      base: () => Promise.resolve("main"),
      cards,
      started: false,
      onActivity: () => undefined,
      shell: (cwd, command) => {
        if (command !== "check-built") return Promise.resolve(PASSED);
        if (onMain(cwd)) mains++;
        // The card's own break at first; later the computer's, everywhere.
        return Promise.resolve(
          broken || !onMain(cwd) ? failing(BUTTONS) : PASSED,
        );
      },
    });

  assert.match((await check()).report ?? "", /the card with buttons/);
  broken = true;
  assert.equal((await check()).report, null);
  assert.equal(mains, 2);
});

test("a card that does not touch what gets built is not held up", async () => {
  const { order } = await walk(["elsewhere"], {
    card: () => failing(BUTTONS),
  });
  assert.deepEqual(order, ["build", "try"]);
});

test("folders, ports and times do not tell two failures apart", () => {
  const said = (folder: string, port: string, ms: string) =>
    problemsOf(
      `- /factory: TypeError at http://127.0.0.1:${port}/assets/index-${ms}abcdef.js:1:2 after ${ms} ms in ${folder}/pages.mjs:3:4`,
    ).map((one) => one.same);
  assert.deepEqual(
    said("/var/a-1/scripts", "4001", "12"),
    said("/home/x/card-2/scripts", "5002", "90"),
  );
  assert.deepEqual(
    problemsOf("at x\nError: The server did not answer.\n").map((p) => p.same),
    ["Error: The server did not answer."],
  );
  // A build's warnings are a list of their own, not what the check found.
  assert.deepEqual(
    problemsOf(
      "(!) Some chunks are large. Consider:\n- Use chunks: see the guide\nThe built page does not work:\n- the page /settings: shows nothing\n",
    ).map((p) => p.same),
    ["- the page /settings: shows nothing"],
  );
});

test("two different build breaks are not the same failure", () => {
  const broken = (why: string) =>
    problemsOf(
      `error during build:\n[vite:esbuild] Transform failed with 1 error:\n/a/b/page.tsx:3:6: ERROR: ${why}\n`,
    ).map((one) => one.same);
  assert.notDeepEqual(broken("Expected identifier"), broken("Unexpected end"));
  // A crash after the build's warnings lists nothing of the check's own.
  assert.deepEqual(
    problemsOf(
      "(!) Some chunks are large. Consider:\n- Use chunks: see the guide\n- Adjust the limit: see there\nError: The server did not answer.\n",
    ).map((one) => one.same),
    ["Error: The server did not answer."],
  );
});

test("the built version's settings are only there when it is tried", () => {
  const copy = copyWithShop();
  const built = [{ id: "shop", tryBuilt: { env: { SERVE_BUILT: "1" } } }];
  assert.equal(copyParts(copy, available)[0]?.env?.SERVE_BUILT, undefined);
  assert.equal(copyParts(copy, available, { built })[0]?.env?.SERVE_BUILT, "1");
});
