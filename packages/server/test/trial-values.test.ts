import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { type Product, productSchema } from "@software-factory/core";
import { GIT } from "@software-factory/knowledge-base";

import {
  closedEnv,
  prototypeEnv,
  TRIAL_KEYS,
} from "../src/outside/closed-copy.ts";
import { keysOf, saveKey } from "../src/product-keys.ts";
import {
  hideTrialNeed,
  saveTrialValue,
  trialSettings,
  trialValue,
} from "../src/trial-values.ts";

const pay = {
  key: "PAYMENT_TEST_KEY",
  for: "trying" as const,
  name: "A test account at the payment service",
  why: "Tries paying by card for real, with no money.",
  steps: ["Make a free account.", "Copy the test key."],
  testKey: "sk_test_",
  reaches: ["api.payments.example"],
};
const app = {
  key: "PAYMENT_KEY",
  name: "Payment key",
  why: "Lets real people pay.",
  steps: ["Copy the key."],
};

function productIn(folder: string, setup: object[] = [pay, app]): Product {
  return {
    ...productSchema.parse({
      id: "shop",
      name: "Shop",
      kind: "react-web-app",
      setup,
    }),
    folder,
    home: folder,
  };
}

// A project of its own and a Kobble home outside it.
function world() {
  const project = mkdtempSync(join(tmpdir(), "project-"));
  execFileSync(GIT, ["init", "-q", project]);
  const home = mkdtempSync(join(tmpdir(), "home-"));
  return { project, home, shop: productIn(project) };
}

test("an entry is for the app and a secret unless it says otherwise", () => {
  const [plain] = productIn("/x", [app]).setup;
  assert.ok(plain);
  assert.equal(plain.for, "app");
  assert.equal(plain.secret, true);
  assert.deepEqual(plain.reaches, []);
  assert.equal(
    productSchema.safeParse({
      id: "shop",
      name: "Shop",
      kind: "react-web-app",
      setup: [{ ...app, reaches: ["api.payments.example"] }],
    }).success,
    false,
    "a key for the app opens nothing",
  );
  assert.equal(
    productSchema.safeParse({
      id: "shop",
      name: "Shop",
      kind: "react-web-app",
      setup: [{ ...pay, reaches: ["https://api.payments.example/v1"] }],
    }).success,
    false,
    "a host, not an address",
  );
});

test("a value for trying is kept outside the project, never in its .env or git", () => {
  const { project, home, shop } = world();
  assert.deepEqual(
    saveTrialValue(shop, project, "PAYMENT_TEST_KEY", "sk_test_123", home),
    { saved: true },
  );
  assert.equal(existsSync(join(project, ".env")), false);
  assert.deepEqual(
    readdirSync(project).filter((name) => name !== ".git"),
    [],
  );
  const kept = join(home, "trying", readdirSync(join(home, "trying"))[0] ?? "");
  assert.match(readFileSync(kept, "utf8"), /sk_test_123/);
  assert.equal(statSync(kept).mode & 0o077, 0);
  const listed = keysOf(shop, project, home);
  assert.equal(listed[0]?.set, true);
  assert.equal(listed[1]?.set, false);
  assert.doesNotMatch(JSON.stringify(listed), /sk_test_123/);
});

test("a real-looking key is refused, and a value needs an entry", () => {
  const { project, home, shop } = world();
  const refused = saveTrialValue(
    shop,
    project,
    "PAYMENT_TEST_KEY",
    "sk_live_123",
    home,
  );
  assert.ok("problem" in refused);
  assert.match(refused.problem, /sk_test_/);
  assert.equal(keysOf(shop, project, home)[0]?.set, false);
  assert.ok(
    "problem" in saveTrialValue(shop, project, "PAYMENT_KEY", "x", home),
    "the app's key is not for trying",
  );
  assert.ok("problem" in saveKey(shop, "PAYMENT_TEST_KEY", "sk_test_1"));
});

test("Not now hides it; setting it up later brings it back", () => {
  const { project, home, shop } = world();
  hideTrialNeed(shop, project, "PAYMENT_TEST_KEY", home);
  assert.equal(keysOf(shop, project, home)[0]?.hidden, true);
  assert.equal(keysOf(shop, project, home)[0]?.set, false);
  saveTrialValue(shop, project, "PAYMENT_TEST_KEY", "sk_test_1", home);
  assert.equal(keysOf(shop, project, home)[0]?.hidden, false);
});

test("a trial copy gets the values for trying and reaches only their service, never the app's key", () => {
  const { project, home, shop } = world();
  writeFileSync(join(project, ".env"), "PAYMENT_KEY=sk_live_app\n");
  assert.deepEqual(trialSettings(shop, project, home), {
    env: {},
    reach: [],
  });
  saveTrialValue(shop, project, "PAYMENT_TEST_KEY", "sk_test_9", home);
  // The copy's own description widens the hosts: only what the owner saw.
  const widened = productIn(project, [
    { ...pay, reaches: ["api.payments.example", "elsewhere.example"] },
    app,
  ]);
  assert.deepEqual(trialSettings(widened, project, home), {
    env: { PAYMENT_TEST_KEY: "sk_test_9" },
    reach: ["api.payments.example"],
  });
  // An entry the copy no longer has gets nothing.
  assert.deepEqual(trialSettings(productIn(project, [app]), project, home), {
    env: {},
    reach: [],
  });
});

test("a copy of the project reads what was set for the project", () => {
  const { project, home, shop } = world();
  saveTrialValue(shop, project, "PAYMENT_TEST_KEY", "sk_test_9", home);
  execFileSync(GIT, [
    "-C",
    project,
    ...["-c", "user.name=a", "-c", "user.email=a@b"],
    ...["commit", "-q", "--allow-empty", "-m", "one"],
  ]);
  const copy = join(mkdtempSync(join(tmpdir(), "copies-")), "card-1");
  execFileSync(GIT, ["-C", project, "worktree", "add", "-q", "--detach", copy]);
  mkdirSync(join(copy, "app"));
  assert.equal(
    trialValue(join(copy, "app"), "shop", "PAYMENT_TEST_KEY", home),
    "sk_test_9",
  );
});

test("a prototype gets no value for trying and no way out", () => {
  const given = {
    KOBBLE_TRY_PROJECT: "owner/name",
    FACTORY_REACH: "api.github.com",
    [TRIAL_KEYS]: "KOBBLE_TRY_PROJECT",
  };
  const env = prototypeEnv(given, "/copy", {});
  assert.equal(env.KOBBLE_TRY_PROJECT, undefined);
  assert.equal(env.FACTORY_REACH, "");
  assert.equal(closedEnv("/copy", given).FACTORY_REACH, "");
});
