import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { request } from "node:http";
import { join } from "node:path";
import { test } from "node:test";

import { appToken, OWNER_TOKEN_FILE } from "../src/app-token.ts";
import { openInBrowser } from "../src/app/open-browser.ts";
import { pageDoor } from "../src/app/page-door.ts";
import { PAGE_HEADER } from "../src/app/presser.ts";
import { THIS_COMPUTER } from "../src/app/reach.ts";
import { aHome, aProject, hub } from "./hub-helpers.ts";

// Only a browser the owner let in presses the page's buttons (issue #1221):
// any other program on this computer may send the page's header, not its key.

const TICKET = /#let-in=(.+)$/;

async function started(knows?: () => Promise<boolean>) {
  const home = aHome();
  const shop = aProject("shop", ["Add a gift wrap option"]);
  const door = pageDoor(aHome(), knows ? { knows } : {});
  const kobble = await hub({
    home,
    open: shop,
    reach: { ...THIS_COMPUTER, door },
  });
  const ask = async (path: string, headers = {}, body?: unknown) => {
    const response = await fetch(`${kobble.address}${path}`, {
      headers,
      ...(body === undefined
        ? {}
        : { method: "POST", body: JSON.stringify(body) }),
    });
    const said = (await response.json()) as Record<string, unknown>;
    return { status: response.status, said };
  };
  const token = appToken(join(shop, "factory"), false, OWNER_TOKEN_FILE);
  const owner = { authorization: `Bearer ${token}` };
  // The link the owner's command prints.
  const link = async () =>
    String((await ask("/api/page/link", owner, {})).said.address);
  return { door, kobble, ask, owner, link };
}

const LANGUAGE = "/api/language";
const CHOICE = { choice: "it" };

// The language is the project's own route: the hub only passes it on, so its
// factory asks for the key itself.
test("the page's header alone presses nothing, in the hub and in a project", async () => {
  const { ask } = await started();
  for (const given of ["1", "", "a-guess"]) {
    const headers = { [PAGE_HEADER]: given };
    for (const path of [LANGUAGE, "/api/projects/add"])
      assert.equal((await ask(path, headers, CHOICE)).status, 403, path);
  }
  // What may be read is read as before.
  assert.equal((await ask("/api/state")).status, 200);
});

test("a link's ticket is traded once for the key", async () => {
  const { ask, link, kobble, door } = await started();
  const page = { [PAGE_HEADER]: "1" };
  assert.deepEqual((await ask("/api/page/pressing", page)).said, {
    may: false,
  });
  const address = await link();
  assert.ok(address.startsWith(`${kobble.address}/#let-in=`));
  const ticket = TICKET.exec(address)?.[1];
  const first = await ask("/api/page/let-in", page, { ticket });
  assert.deepEqual(first.said, { key: door.key() });
  assert.equal(
    (await ask("/api/page/let-in", page, { ticket })).status,
    403,
    "a ticket works once",
  );
  const mine = { [PAGE_HEADER]: door.key() };
  assert.deepEqual((await ask("/api/page/pressing", mine)).said, { may: true });
  assert.equal((await ask(LANGUAGE, mine, CHOICE)).status, 200);
});

test("without the ticket, or from another web page, nobody gets the key", async () => {
  const { ask } = await started();
  const page = { [PAGE_HEADER]: "1" };
  for (const body of [{}, { ticket: "made-up" }, { ticket: 1 }])
    assert.equal((await ask("/api/page/let-in", page, body)).status, 403);
});

test("the owner's own browser gets the key without a ticket", async () => {
  const { ask, door } = await started(() => Promise.resolve(true));
  const page = { [PAGE_HEADER]: "1" };
  assert.deepEqual((await ask("/api/page/let-in", page, {})).said, {
    key: door.key(),
  });
  // Another web page in that browser cannot send the header.
  assert.equal((await ask("/api/page/let-in", {}, {})).status, 403);
});

// fetch does not let a test choose its Host; any other program can.
const linkNaming = (address: string, host: string, owner: object) =>
  new Promise<string>((resolve, reject) => {
    const asked = request(`${address}/api/page/link`, {
      method: "POST",
      headers: { ...owner, host },
    });
    asked.on("response", (response) => {
      let said = "";
      response.on("data", (part) => (said += String(part)));
      response.on("end", () => {
        resolve(said);
      });
    });
    asked.on("error", reject);
    asked.end("{}");
  });

test("a link is only ever to Kobble's own port", async () => {
  const { kobble, owner } = await started();
  const said = await linkNaming(kobble.address, "localhost:1", owner);
  const port = new URL(kobble.address).port;
  assert.ok(said.includes(`http://localhost:${port}/#let-in=`), said);
});

test("only the refusal for a missing key says so", async () => {
  const { ask } = await started();
  const page = { [PAGE_HEADER]: "1" };
  for (const path of [LANGUAGE, "/api/projects/add", "/api/lan"]) {
    const asked = await ask(path, page, path === "/api/lan" ? undefined : {});
    assert.equal(asked.said.code, "page-key", path);
  }
  // Another refusal, which asking to be let in again would not help.
  assert.equal((await ask("/api/page/let-in", page, {})).said.code, undefined);
});

test("the network's key is only for a browser that may press", async () => {
  const { ask, door } = await started();
  assert.equal((await ask("/api/lan")).status, 403);
  assert.equal((await ask("/api/lan", { [PAGE_HEADER]: "1" })).status, 403);
  const mine = { [PAGE_HEADER]: door.key() };
  assert.equal((await ask("/api/lan", mine)).status, 200);
});

test("the owner's assistant gets a link with the owner token, no other program", async () => {
  const { ask, link, kobble } = await started();
  assert.equal(
    (await ask("/api/page/link", { [PAGE_HEADER]: "1" }, {})).status,
    403,
  );
  assert.ok((await link()).startsWith(`${kobble.address}/#let-in=`));
});

test("a Kobble that is only tried lets every page press", async () => {
  const home = aHome();
  const kobble = await hub({ home, open: aProject("shop", []) });
  const said = await fetch(`${kobble.address}/api/page/pressing`);
  assert.equal(((await said.json()) as { may: boolean }).may, true);
});

test("the key is kept for its owner only, and a ticket ends after two minutes", () => {
  const home = aHome();
  let now = 0;
  const door = pageDoor(home, { now: () => now });
  assert.equal(statSync(join(home, ".kobble", "page-key")).mode & 0o777, 0o600);
  // The same after a restart: a browser stays let in.
  assert.equal(pageDoor(home).key(), door.key());
  const late = door.ticket();
  now = 2 * 60_000 + 1;
  assert.equal(door.letIn(late), null);
  assert.equal(door.letIn(door.ticket()), door.key());
});

test(
  "without a screen no browser is opened",
  { skip: process.platform !== "linux" },
  async () => {
    assert.equal(await openInBrowser("http://localhost:1/", {}), false);
  },
);
