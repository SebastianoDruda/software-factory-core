// A browser call that is not answered ends at the limit, and the browser is
// started again: the next call works, in the same conversation.

import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { waitFor } from "../src/extensions/factory/builder/wait-for.ts";
import { limitedBrowser } from "../src/kobble/browser-limit.ts";
import { picturesHeld } from "../src/kobble/picture-wait.ts";
import { shotsNamed } from "../src/kobble/shot-names.ts";
import { call } from "./mcp-call.ts";
import { connect, end, open, pretend, tool } from "./pretend-browser.ts";

test("the tools a call can run long in say how long one may take", async () => {
  const browser = await limitedBrowser(() => pretend(1, []));
  try {
    const { id } = await call(browser.url, "", {
      id: 1,
      method: "initialize",
    });
    const { said } = await call(browser.url, id, {
      id: 2,
      method: "tools/list",
    });
    const data = /^data: (.+)$/m.exec(said)?.[1] ?? "";
    const [script, click] = (
      JSON.parse(data) as { result: { tools: { description: string }[] } }
    ).result.tools;
    assert.match(
      script?.description ?? "",
      /^Run code\.\n\nOne browser call may take 120 seconds at most/,
    );
    assert.equal(click?.description, "Click.");
  } finally {
    browser.close();
  }
});

test("a call that is not answered ends with a plain message, and the next one works on a new browser", async () => {
  const ended: number[] = [];
  let started = 0;
  const browser = await limitedBrowser(() => pretend(++started, ended), 300);
  try {
    const { id } = await call(browser.url, "", {
      id: 1,
      method: "initialize",
    });
    assert.match(
      (await call(browser.url, id, tool(2, "snapshot"))).said,
      /browser 1/,
    );

    const [first, second] = await Promise.all([
      call(browser.url, id, tool(3, "hang")),
      call(browser.url, id, tool(4, "hang")),
    ]);
    for (const [answer, asked] of [
      [first, 3],
      [second, 4],
    ] as const) {
      const data = /^data: (.+)$/m.exec(answer.said)?.[1] ?? "";
      const said = JSON.parse(data) as {
        id: number;
        result: { isError: boolean; content: { text: string }[] };
      };
      assert.equal(said.id, asked);
      assert.equal(said.result.isError, true);
      assert.match(
        said.result.content[0]?.text ?? "",
        /browser stopped answering.*may already have happened/,
      );
    }
    assert.match(first.said, /no answer within/);
    assert.match(second.said, /stopped answering another call/);

    const next = await call(browser.url, id, tool(5, "snapshot"));
    assert.match(next.said, /browser 2/);
    assert.equal(next.id, id);
    assert.deepEqual(ended, [1]);
    assert.equal(started, 2);
  } finally {
    browser.close();
  }
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(ended, [1, 2]);
});

test("a screenshot stopped at the limit says no picture was saved", async () => {
  const root = join(tmpdir(), "shots-limit");
  const browser = await shotsNamed(
    await picturesHeld(await limitedBrowser(() => pretend(1, []), 300), root),
    { root, short: root, unnamed: root },
  );
  try {
    const { id } = await call(browser.url, "", {
      id: 1,
      method: "initialize",
    });
    const { said } = await call(
      browser.url,
      id,
      tool(2, "browser_take_screenshot"),
    );
    assert.match(said, /No picture was saved at .*page-.*\.png/);
    assert.match(said, /browser stopped answering/);
  } finally {
    browser.close();
  }
});

async function withBrowser(
  run: (browser: Awaited<ReturnType<typeof limitedBrowser>>) => Promise<void>,
  limitMs?: number,
) {
  let started = 0;
  const browser = await limitedBrowser(() => pretend(++started, []), limitMs);
  try {
    await run(browser);
  } finally {
    browser.close();
  }
}

test("what the browser cannot read is never taken for the page", () =>
  withBrowser(async (browser) => {
    const agent = await connect(browser.url);
    await call(browser.url, agent, tool(2, "browser_click"));
    await assert.rejects(
      browser.watch()(),
      /the browser says: No page to read/,
    );
  }));

test("a wait keeps to the agent's page while a second connection comes and goes", () =>
  withBrowser(async (browser) => {
    const agent = await connect(browser.url);
    await open(browser.url, agent, "agent page");
    let other = "";
    let readings = 0;
    const said = await waitFor(
      { gone: "agent page", seconds: 60 },
      {
        watch: browser.watch,
        now: () => readings * 1000,
        wait: async () => {
          readings += 1;
          if (readings === 1) {
            other = await connect(browser.url);
            await open(browser.url, other, "other page");
          }
          if (readings === 2) await end(browser.url, other);
          if (readings === 4) await open(browser.url, agent, "done");
        },
      },
    );
    assert.match(said, /^It happened after 4 s\. The page now:\ndone$/);
  }));

test("a connection that only opens is never read", () =>
  withBrowser(async (browser) => {
    const agent = await connect(browser.url);
    await open(browser.url, agent, "agent page");
    const other = await connect(browser.url);
    await call(browser.url, other, { id: 3, method: "tools/list" });
    assert.equal(await browser.watch()(), "agent page");
  }));

test("a connection that has ended is not picked again", () =>
  withBrowser(async (browser) => {
    const agent = await connect(browser.url);
    await open(browser.url, agent, "agent page");
    const other = await connect(browser.url);
    await open(browser.url, other, "other page");
    await end(browser.url, other);
    assert.equal(await browser.watch()(), "agent page");
  }));

test("when the agent's connection ends, the wait does not move to another", () =>
  withBrowser(async (browser) => {
    const other = await connect(browser.url);
    await open(browser.url, other, "other page");
    const agent = await connect(browser.url);
    await open(browser.url, agent, "agent page");
    const read = browser.watch();
    await end(browser.url, agent);
    await assert.rejects(read(), /the connection to it has ended/);
  }));

test("a restarted browser ends a wait, and the next one reads the new page", () =>
  withBrowser(async (browser) => {
    const agent = await connect(browser.url);
    await open(browser.url, agent, "old page");
    const before = browser.watch();
    await call(browser.url, agent, tool(3, "hang"));
    await assert.rejects(before(), /it was restarted/);
    // The client says something else first: still no page to read.
    await call(browser.url, agent, { id: 4, method: "tools/list" });
    assert.equal(await browser.watch()(), null);
    await open(browser.url, agent, "new page");
    assert.equal(await browser.watch()(), "new page");
  }, 300));
