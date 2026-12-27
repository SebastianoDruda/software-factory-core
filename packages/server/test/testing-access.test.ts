import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  type Claude,
  KobbleStore,
  type Product,
  readTestingAccess,
} from "@software-factory/core";

import {
  AccessCheck,
  type AccessOptions,
} from "../src/extensions/testing/access.ts";
import { plugsOf } from "./plugs.ts";
import { testFactory } from "./testing-factory.ts";

// Start on Testing: each app is opened and signed in to, one person is
// suggested for each kind of user, and only what is missing is left.

const SHOP = {
  id: "shop",
  name: "Shop",
  about: "Customers order.",
  users: [{ who: "customer", does: "orders" }],
  standIns: {
    about: "made up",
    env: {},
    signIn: { user: "anna@example.com", password: "made-up" },
  },
} as unknown as Product;
const ORDERS = {
  id: "orders",
  name: "Orders",
  about: "Drivers deliver.",
  users: [{ who: "driver", does: "delivers" }],
} as unknown as Product;

const PEOPLE = {
  people: [
    { name: "Anna", place: "Keeps a small shop", about: "Orders on the bus." },
    { name: "Ben", place: "Drives the deliveries", about: "One hand free." },
  ],
};

// Answers by what it is asked; `says` per app's address.
function claudeSaying(says: Record<string, object | null>) {
  const asked: string[] = [];
  const claude: Claude = {
    run: (options) => {
      asked.push(options.prompt);
      const address = /http:\S+?(?=\.\n)/.exec(options.prompt)?.[0] ?? "";
      const answer = options.prompt.startsWith("Suggesting")
        ? PEOPLE
        : says[address];
      return Promise.resolve(
        answer
          ? { ok: true, text: JSON.stringify(answer) }
          : { ok: false, text: "", error: "spawn claude ENOENT" },
      );
    },
  };
  return { claude, asked };
}

function check(more: Partial<AccessOptions> = {}) {
  const factory = mkdtempSync(join(tmpdir(), "access-"));
  const store = new KobbleStore(factory);
  const plugs = plugsOf(store);
  const cards: string[] = [];
  const started: (string | null)[] = [];
  const access = new AccessCheck({
    claude: claudeSaying({
      "http://localhost/shop": { state: "signed-in", who: "customer" },
      "http://localhost/orders": { state: "no-sign-in" },
    }).claude,
    cwd: factory,
    store: () => store,
    personas: () => plugs.personas,
    apps: () => [
      { id: "shop", name: "Shop", does: "" },
      { id: "orders", name: "Orders", does: "" },
    ],
    app: (product) => {
      started.push(product);
      return Promise.resolve(`http://localhost/${product ?? ""}`);
    },
    browser: () =>
      Promise.resolve({ url: "http://localhost:9/mcp", close: () => {} }),
    products: () => [SHOP, ORDERS],
    busy: () => false,
    card: (title) => {
      cards.push(title);
      return Promise.resolve(40 + cards.length);
    },
    cardOver: () => Promise.resolve(false),
    onChange: () => {},
    waitMs: 5,
    ...more,
  });
  return { factory, store, access, cards, started, plugs };
}

test("never tried: nothing is there, and looking at it starts nothing", () => {
  const { access, started } = check();
  assert.equal(access.view(), null);
  assert.deepEqual(started, []);
});

test("each app says how it went, and one person is suggested for each kind of user", async () => {
  const said = claudeSaying({
    "http://localhost/shop": { state: "signed-in", who: "customer" },
    "http://localhost/orders": { state: "no-sign-in" },
  });
  const { factory, store, access, plugs } = check({ claude: said.claude });
  access.start();
  await access.settled();
  const view = access.view();
  assert.ok(view);
  assert.equal(view.running, false);
  assert.deepEqual(
    view.apps.map((app) => [app.id, app.state, app.who]),
    [
      ["shop", "signed-in", "customer"],
      // Nothing said of who: the first kind of user the product names.
      ["orders", "no-sign-in", "driver"],
    ],
  );
  assert.deepEqual(
    view.people?.map((one) => [one.name, Boolean(one.face.hat)]),
    [
      ["Anna", true],
      ["Ben", true],
    ],
  );
  assert.equal(plugs.personas.all().length, 0);
  // The made-up sign-in reaches the shop's try only.
  assert.match(said.asked[0] ?? "", /anna@example\.com/);
  assert.match(said.asked[1] ?? "", /no made-up sign-in/);
  assert.match(
    readFileSync(join(factory, ".gitignore"), "utf8"),
    /kobble\/testing-access\.json/,
  );
  assert.equal(readTestingAccess(store.root)?.apps.length, 2);

  // One left out: only the others are added, and no more are suggested.
  access.addPeople(["Ben"]);
  assert.deepEqual(
    plugs.personas.all().map((one) => one.name),
    ["Ben"],
  );
  assert.equal(access.view()?.people, null);
  assert.throws(() => {
    access.addPeople(["Anna"]);
  }, /already/);
});

test("a project with personas gets no suggestions", async () => {
  const said = claudeSaying({
    "http://localhost/shop": { state: "open" },
    "http://localhost/orders": { state: "open" },
  });
  const { access, plugs } = check({ claude: said.claude });
  plugs.personas.add({ name: "Kim" });
  access.start();
  await access.settled();
  assert.equal(access.view()?.people, null);
  assert.ok(!said.asked.some((one) => one.startsWith("Suggesting")));
});

test("without the AI the apps are still started, and the rest says it waits", async () => {
  const { access, started } = check({ claude: claudeSaying({}).claude });
  // The suggestions fail too.
  access.start();
  await access.settled();
  const view = access.view();
  assert.ok(view);
  assert.deepEqual(started, ["shop", "orders"]);
  assert.deepEqual(
    view.apps.map((app) => app.state),
    ["untried", "untried"],
  );
  assert.match(view.apps[0]?.why ?? "", /ENOENT/);
});

test("an app that does not start is broken, and each gap gets one card", async () => {
  const { access, cards } = check({
    app: (product) =>
      product === "shop"
        ? Promise.reject(new Error("It did not start."))
        : Promise.resolve("http://localhost/orders"),
  });
  access.start();
  await access.settled();
  assert.deepEqual(
    access.view()?.apps.map((app) => [app.state, app.why]),
    [
      ["broken", "It did not start."],
      ["no-sign-in", null],
    ],
  );
  assert.equal(await access.makeCard("orders"), 41);
  assert.equal(await access.makeCard("orders"), 41);
  assert.deepEqual(cards, ["Add a made-up driver to sign in to Orders as"]);
  assert.equal(access.view()?.apps[1]?.card, 41);
  await assert.rejects(access.makeCard("nothing"), /Nothing is missing/);
});

test("two presses at once make one card; a finished card frees the row", async () => {
  let over = false;
  const { access, cards } = check({ cardOver: () => Promise.resolve(over) });
  access.start();
  await access.settled();
  assert.deepEqual(
    await Promise.all([access.makeCard("orders"), access.makeCard("orders")]),
    [41, 41],
  );
  assert.equal(cards.length, 1);
  access.start();
  await access.settled();
  assert.equal(access.view()?.apps[1]?.card, 41);
  // Done, and it still cannot sign in: a new card can be made.
  over = true;
  access.start();
  await access.settled();
  assert.equal(access.view()?.apps[1]?.card, null);
  assert.equal(await access.makeCard("orders"), 42);
});

test("while a card is being built it waits, and says so", async () => {
  let busy = true;
  const { access, started } = check({ busy: () => busy });
  access.start();
  access.start();
  await new Promise((done) => setTimeout(done, 20));
  assert.equal(access.view()?.waiting, true);
  assert.deepEqual(started, []);
  busy = false;
  await access.settled();
  assert.equal(access.view()?.waiting, false);
  assert.deepEqual(started, ["shop", "orders"]);
});

test("a test that cannot use an app brings it back, also when never tried", () => {
  const { access } = check();
  access.unusable("orders", "broken", "A blank page.");
  assert.deepEqual(access.view()?.apps, [
    {
      id: "orders",
      name: "Orders",
      state: "broken",
      who: "driver",
      why: "A blank page.",
      card: null,
    },
  ]);
});

test("opening Testing starts no app; a test on an app that does not start says so there", async () => {
  const asked: (string | null)[] = [];
  const factory = await testFactory(
    () => claudeSaying({}).claude,
    (product) => {
      asked.push(product);
      return Promise.reject(new Error("The shop did not start."));
    },
  );
  try {
    const read = () =>
      factory.read<{ access: null | { apps: { state: string }[] } }>(
        "/api/kobble/testing",
      );
    assert.equal((await read()).access, null);
    assert.deepEqual(asked, []);

    const started = await factory.start({
      persona: "noah",
      task: "Buy shoes",
    });
    await factory.finished(started.body.test.id);
    assert.deepEqual(
      (await read()).access?.apps.map((app) => app.state),
      ["broken"],
    );
  } finally {
    factory.close();
  }
});
