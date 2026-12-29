import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { run, Workspace } from "@software-factory/core";

import {
  checkEnvIn,
  settingsForCopy,
} from "../src/extensions/factory/builder/copy-addresses.ts";
import { copyParts } from "../src/extensions/factory/builder/copy-servers.ts";
import { openCopies } from "../src/extensions/factory/builder/open-lines-copy.ts";
import { phoneSettings } from "../src/extensions/factory/try-it/phone-settings.ts";
import { available, takeHighPlace } from "./copy-with-shop.ts";

// In a copy, a product that talks to another one reaches the copy's own
// (#915): through its settings file and its test settings. The owner's
// files stay as they are.

const SHOP_ENV = [
  "# The till on this computer is at http://localhost:4712",
  "TILL_URL=http://localhost:4712/api",
  "PAYMENTS_URL=https://pay.example.com:4712",
  "OTHER_COMPUTER=http://10.0.0.4712:4712",
  "TILL_PORT=4712",
  "EXPO_PUBLIC_API_URL=http://127.0.0.1:4712",
  "",
].join("\n");
const TILL_ENV = "ALLOWED=http://localhost:4711,http://127.0.0.1:4711\n";
const METRICS_ENV = "METRICS=localhost:4790/metrics\n";

// The owner's checkout: two made-up products, their examples committed, and
// the owner's own settings, which git ignores.
async function project(): Promise<string> {
  const source = mkdtempSync(join(tmpdir(), "copy-addresses-"));
  const write = (file: string, content: string) => {
    mkdirSync(join(source, file, ".."), { recursive: true });
    writeFileSync(join(source, file), content);
  };
  write(".gitignore", ".env\n.env.test\n.env.*.local\n");
  write(
    "factory/factory.json",
    JSON.stringify({
      name: "Beta",
      kits: ["expo-app", "nestjs-backend"],
      products: ["shop", "till"],
    }),
  );
  write(
    "shop/product.json",
    JSON.stringify({
      id: "shop",
      name: "Shop",
      kind: "expo-app",
      port: 4711,
      dependsOn: ["till"],
      checkEnv: {
        TILL_ADDRESS: "{address:till}",
        TILL_PORT: "{port:till}",
        TILL_METRICS: "{port:till:METRICS_PORT}",
        E2E_PORT: "{port}",
      },
    }),
  );
  write(
    "till/product.json",
    JSON.stringify({
      id: "till",
      name: "Till",
      kind: "nestjs-backend",
      port: 4712,
      extraPorts: { METRICS_PORT: 4790 },
    }),
  );
  write("shop/.env.example", SHOP_ENV);
  write("till/.env.example", TILL_ENV);
  write("till/.env.test.example", METRICS_ENV);
  write("till/.env.shared.example", TILL_ENV);
  await run("git", ["init", "-q", "-b", "main", source]);
  await run("git", ["-C", source, "add", "-A"]);
  // A settings file the project commits.
  write("till/.env.shared", TILL_ENV);
  await run("git", ["-C", source, "add", "-f", "till/.env.shared"]);
  await run("git", [
    ...["-C", source, "-c", "user.name=Test", "-c", "user.email=t@example.com"],
    ...["commit", "-qm", "two products"],
  ]);
  write("shop/.env", SHOP_ENV);
  write("till/.env", TILL_ENV);
  return source;
}

async function copyOf(source: string) {
  const workspaces = `${source}-copies`;
  // A high place of its own: its ports are listened on below.
  takeHighPlace(join(workspaces, "card-1"), 7);
  const workspace = new Workspace(
    {
      source,
      workspaces,
      baseBranch: "main",
      onSettings: (folder) => {
        settingsForCopy(folder, available);
      },
    },
    "card-1",
  );
  await workspace.prepareReadOnly();
  const parts = copyParts(workspace.path, available);
  const portOfPart = (id: string) => {
    const port = parts.find((one) => one.id === id)?.port;
    assert.ok(port && "fixed" in port);
    return port.fixed;
  };
  const metrics = parts.find((one) => one.id === "till")?.extraPorts;
  return {
    path: workspace.path,
    shop: portOfPart("shop"),
    till: portOfPart("till"),
    metrics: metrics?.METRICS_PORT ?? 0,
  };
}

const read = (folder: string, file: string) =>
  readFileSync(join(folder, file), "utf8");

test("the copy's settings files name the copy's own products; the owner's stay", async () => {
  const source = await project();
  const { path, shop, till, metrics } = await copyOf(source);
  assert.equal(
    read(path, "shop/.env"),
    SHOP_ENV.replace(
      "TILL_URL=http://localhost:4712",
      `TILL_URL=http://localhost:${String(till)}`,
    ).replace("127.0.0.1:4712", `127.0.0.1:${String(till)}`),
  );
  // The other way round too: the server's list of allowed screens.
  assert.equal(
    read(path, "till/.env"),
    TILL_ENV.replaceAll("4711", String(shop)),
  );
  assert.equal(
    read(path, "till/.env.test"),
    METRICS_ENV.replace("4790", String(metrics)),
  );
  // Again changes nothing more.
  const once = read(path, "shop/.env");
  settingsForCopy(path, available);
  assert.equal(read(path, "shop/.env"), once);
  assert.equal(read(source, "shop/.env"), SHOP_ENV);
  assert.equal(read(source, "till/.env"), TILL_ENV);
  assert.equal(read(path, "shop/.env.example"), SHOP_ENV);
});

test("a settings file the project commits is left as it is", async () => {
  const { path } = await copyOf(await project());
  assert.equal(read(path, "till/.env.shared"), TILL_ENV);
  assert.equal(await run("git", ["-C", path, "status", "--porcelain"]), "");
});

test("a program that reads its settings file reaches the copy's product", async () => {
  const { path, till } = await copyOf(await project());
  const server = createServer((_, answer) => answer.end("the copy's till"));
  await new Promise<void>((done) => server.listen(till, "127.0.0.1", done));
  try {
    const said = await run(
      process.execPath,
      [
        "-e",
        "process.loadEnvFile('.env'); fetch(process.env.TILL_URL.replace('localhost', '127.0.0.1')).then((r) => r.text()).then(console.log)",
      ],
      { cwd: join(path, "shop") },
    );
    assert.equal(said.trim(), "the copy's till");
  } finally {
    server.close();
  }
});

test("the copy Run the checks tries in reaches its own products", async () => {
  const source = await project();
  await run("git", ["-C", source, "branch", "factory/issue-1"]);
  const copies = `${source}-copies`;
  takeHighPlace(join(copies, "checks-1"), 7);
  const made = await openCopies({ project: source, copies, available })(
    1,
    () => undefined,
  );
  const till = copyParts(made.path, available).find((one) => one.id === "till");
  assert.ok(till?.port && "fixed" in till.port);
  assert.match(
    read(made.path, "shop/.env"),
    new RegExp(`TILL_URL=http://localhost:${String(till.port.fixed)}/api`),
  );
  await made.remove();
});

test("test settings name another product's port and address in the copy", async () => {
  const { path, till, metrics } = await copyOf(await project());
  const env = checkEnvIn(path, available, [
    {
      folder: join(path, "shop"),
      checkEnv: {
        TILL_ADDRESS: "{address:till}",
        TILL_PORT: "{port:till}",
        TILL_METRICS: "{port:till:METRICS_PORT}",
      },
    },
  ]);
  assert.equal(env.TILL_ADDRESS, `http://127.0.0.1:${String(till)}`);
  assert.equal(env.TILL_PORT, String(till));
  assert.equal(env.TILL_METRICS, String(metrics));
});

test("a phone app still gets an address the phone reaches", async () => {
  const { path, till } = await copyOf(await project());
  phoneSettings(
    path,
    copyParts(path, available),
    copyParts(path, available, { written: true }),
    "192.0.2.20",
  );
  assert.match(
    read(path, "shop/.env.development.local"),
    new RegExp(`EXPO_PUBLIC_API_URL='http://192\\.0\\.2\\.20:${String(till)}'`),
  );
});
