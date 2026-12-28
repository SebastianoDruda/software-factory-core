import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";

import {
  holderIn,
  isOwn,
  isOwnBrowser,
  sameView,
} from "../src/app/own-browser.ts";

// The owner's own browser presses without being let in; what an agent runs
// does not, whatever it says of itself.

const mac = process.platform === "darwin";
const CHROME = mac
  ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  : "/opt/google/chrome/chrome";
const KOBBLE = 50;

// The browser, its network helper (30), and Kobble with an agent (60).
const running = (browser: string, parent = 1) => [
  { pid: 1, parent: 0, command: "/sbin/launchd" },
  { pid: 20, parent, command: browser },
  { pid: 30, parent: 20, command: `${CHROME} --type=utility` },
  { pid: KOBBLE, parent: 1, command: "node software-factory" },
  { pid: 60, parent: KOBBLE, command: "claude -p" },
];

test("an installed browser the owner opened is their own", () => {
  assert.equal(isOwn(30, CHROME, running(CHROME), KOBBLE), true);
  const profile = `${CHROME} --profile-directory=Work`;
  assert.equal(isOwn(30, CHROME, running(profile), KOBBLE), true);
});

test("a browser an agent started, or one that is steered, is not", () => {
  assert.equal(isOwn(30, CHROME, running(CHROME, 60), KOBBLE), false);
  for (const flag of [
    "--headless=new",
    "--remote-debugging-port=9222",
    "--user-data-dir=/home/me/x",
  ])
    assert.equal(
      isOwn(30, CHROME, running(`${CHROME} ${flag}`), KOBBLE),
      false,
      flag,
    );
});

test("any other program is not, also with a browser's name", () => {
  for (const path of [
    "/usr/bin/curl",
    "/opt/homebrew/bin/node",
    "/home/me/copy/chrome",
    "/Users/me/Library/Caches/ms-playwright/chromium/chrome",
    "/Applications/Other.app/Contents/MacOS/chrome",
    "",
  ])
    assert.equal(isOwn(30, path, running(CHROME), KOBBLE), false, path);
  // One that ended meanwhile is not known.
  assert.equal(isOwn(99, CHROME, running(CHROME), KOBBLE), false);
});

test("the browser in another app on a Mac is one too", { skip: !mac }, () => {
  const webkit =
    "/System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.Networking.xpc/Contents/MacOS/com.apple.WebKit.Networking";
  const all = [{ pid: 9, parent: 1, command: webkit }];
  assert.equal(isOwn(9, webkit, all, KOBBLE), true);
});

test("the end that connects is asked about, not Kobble's own", () => {
  const said =
    "p50\nn127.0.0.1:4330->127.0.0.1:56731\np30\nn127.0.0.1:56731->127.0.0.1:4330\n";
  assert.equal(holderIn(said, 56_731), 30);
  assert.equal(holderIn(said, 1), null);
});

test("a program that asks is really looked up, and refused", async () => {
  let port: number | undefined;
  const server = createServer((incoming, response) => {
    port = incoming.socket.remotePort;
    void isOwnBrowser(port).then((own) => response.end(String(own)));
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const at = `http://127.0.0.1:${String((server.address() as AddressInfo).port)}`;
  assert.equal(await (await fetch(at)).text(), "false");
  assert.ok(port);
  server.close();
  server.closeAllConnections();
  assert.equal(await isOwnBrowser(undefined), false);
});

test("on Linux a browser from an agent's closed shell is not the owner's, also detached", () => {
  const known = new Map([
    [process.pid, "mnt:[1]"],
    [7, "mnt:[1]"],
    [8, "mnt:[2]"],
  ]);
  const views = (pid: number) => known.get(pid) ?? "";
  assert.equal(sameView(7, views, "linux"), true);
  assert.equal(sameView(8, views, "linux"), false);
  // Its view cannot be read, or not even Kobble's own.
  assert.equal(sameView(9, views, "linux"), false);
  assert.equal(
    sameView(7, () => "", "linux"),
    false,
  );
});
