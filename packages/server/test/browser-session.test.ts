// The browser keeps an agent's page although the agent answers the browser's
// check late, as on a busy computer: what a page showed is still there.

import assert from "node:assert/strict";
import { test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { PingRequestSchema } from "@modelcontextprotocol/sdk/types.js";

import { chromeInstalled, playwrightBrowser } from "../src/kobble/browser.ts";

// Past the 5 seconds the browser's server waits unless told otherwise.
const LATE_MS = 7_000;

test("a late answer to the browser's check does not lose the page", async (t) => {
  if (!chromeInstalled()) {
    t.skip("no Chrome on this computer");
    return;
  }
  const browser = await playwrightBrowser();
  const client = new Client({ name: "test", version: "1" });
  let pinged = 0;
  // Every check is answered late: one is asked soon after the first call,
  // when the server checks at all.
  client.setRequestHandler(PingRequestSchema, async () => {
    pinged += 1;
    await sleep(LATE_MS, undefined, { ref: false });
    return {};
  });
  try {
    await client.connect(
      new StreamableHTTPClientTransport(new URL(browser.url)),
    );
    const call = async (name: string, args: Record<string, unknown> = {}) => {
      const answer = await client.callTool({ name, arguments: args });
      return (answer.content as { text: string }[])[0]?.text ?? "";
    };
    await call("browser_navigate", { url: "data:text/html,<p>Still here</p>" });
    await sleep(LATE_MS);
    assert.match(await call("browser_snapshot"), /Still here/);
    assert.equal(pinged, 0);
  } finally {
    await client.close();
    browser.close();
    // The browser ends on its own time, and writes until then.
    await sleep(1_000);
  }
});
