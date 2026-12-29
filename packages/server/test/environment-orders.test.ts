import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { findProducts, type Part } from "@software-factory/core";
import { allKits } from "@software-factory/kits";
import { Launcher } from "@software-factory/launcher";

import { freePort } from "../../../scripts/test-ports.ts";
import { itemsSchema } from "../../kits/starters/react-web-app/src/api/items.schema.ts";
import { makeEnvironment } from "../src/app/environment/make.ts";
import { ACME } from "./kobble-factory.ts";

// Acme's Orders service starts the way the System page starts a product (the
// launcher, with the part its kit makes of product.json) on a computer with
// no Docker and no database, reaches Running, and answers with the made-up
// world, also what the Shop's front page asks for. Only its packages step is left out here (it needs the network); the
// demo's start command needs none.

test("Orders reaches Running with no database, and the Shop's wait for it ends", async () => {
  const parent = mkdtempSync(join(tmpdir(), "env-orders-"));
  const copy = join(parent, "acme");
  makeEnvironment(ACME, copy);
  const product = findProducts(join(copy, "factory")).products.find(
    (one) => one.id === "orders",
  );
  assert.ok(product);
  const port = await freePort();
  const kit = allKits.find((one) => one.kind === product.kind);
  const [part] = kit?.partsFor(product) ?? [];
  assert.ok(part);
  const orders: Part = {
    ...part,
    prepare: [],
    needs: [],
    env: { ...part.env, PORT: String(port) },
    port: { fixed: port },
  };
  const launcher = new Launcher({ root: copy, parts: [orders], everyMs: 100 });
  try {
    await launcher.start("orders");
    assert.equal(
      launcher.state().find((one) => one.id === "orders")?.light,
      "running",
    );
    const address = `http://127.0.0.1:${String(port)}`;
    assert.deepEqual(await (await fetch(`${address}/health`)).json(), {
      status: "ok",
    });
    const products = (await (
      await fetch(`${address}/api/products`)
    ).json()) as {
      name: string;
    }[];
    assert.ok(products.some((one) => one.name === "Sourdough loaf"));
    assert.equal((await fetch(`${address}/api/nothing`)).status, 404);
    // The Shop's front page is its kit's starter's: in every situation the
    // items must have the form it checks, and say what the catalogue says.
    assert.ok(product.world);
    for (const file of readdirSync(join(product.folder, product.world))) {
      const key = file.replace(/\.json$/, "");
      await fetch(`${address}/api/situation/${key}`, { method: "POST" });
      const { items } = itemsSchema.parse(
        await (await fetch(`${address}/api/items`)).json(),
      );
      const catalogue = (await (
        await fetch(`${address}/api/products`)
      ).json()) as { name: string; in_stock: number }[];
      assert.deepEqual(
        items.map((one) => [one.name, one.note === "Sold out"]),
        catalogue.map((one) => [one.name, one.in_stock === 0]),
        key,
      );
    }
  } finally {
    await launcher.stopAll();
    launcher.close();
    rmSync(parent, { recursive: true, force: true });
  }
});
