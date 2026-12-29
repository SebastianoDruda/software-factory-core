// A browser call that is not answered ends at the limit, and the browser is
// started again: the next call works, in the same conversation.

import assert from "node:assert/strict";
import { createServer, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { waitFor } from "../src/extensions/factory/builder/wait-for.ts";
import { limitedBrowser, type Running } from "../src/kobble/browser-limit.ts";
import { shotsNamed } from "../src/kobble/shot-names.ts";
import { call } from "./mcp-call.ts";

type Said = {
  id?: number;
  method?: string;
  params?: { name?: string; arguments?: { url?: string } };
};

async function bodyOf(request: IncomingMessage): Promise<Said> {
  let text = "";
  for await (const piece of request) text += String(piece);
  return JSON.parse(text || "{}") as Said;
}

const LISTED = [
  { name: "browser_run_code_unsafe", description: "Run code." },
  { name: "browser_click", description: "Click." },
];

// A pretend browser: it names itself in every answer, knows only the
// sessions it opened and has not ended, and never answers the tool "hang".
// Each session has a page of its own, opened by "browser_navigate"; without
// one, the browser cannot say what its page holds.
async function pretend(number: number, ended: number[]): Promise<Running> {
  const sessions = new Map<string, string | null>();
  let opened = 0;
  const server = createServer((request, response) => {
    void bodyOf(request).then((said) => {
      const asked = request.headers["mcp-session-id"];
      if (said.method === "initialize") {
        const id = `session-${String(number)}-${String(++opened)}`;
        sessions.set(id, null);
        response.setHeader("mcp-session-id", id);
      } else if (typeof asked !== "string" || !sessions.has(asked)) {
        response.writeHead(404).end();
        return;
      } else response.setHeader("mcp-session-id", asked);
      if (request.method === "DELETE") {
        sessions.delete(String(asked));
        response.writeHead(200).end();
        return;
      }
      if (said.id === undefined) {
        response.writeHead(202).end();
        return;
      }
      response.writeHead(200, { "content-type": "text/event-stream" });
      response.flushHeaders();
      const { name, arguments: args } = said.params ?? {};
      const session = String(asked);
      if (name === "browser_navigate" && args?.url)
        sessions.set(session, args.url);
      if (name === "browser_snapshot") {
        const page = sessions.get(session);
        const result = {
          isError: !page,
          content: [
            { type: "text", text: page ?? "### Error\nNo page to read" },
          ],
        };
        response.end(
          `data: ${JSON.stringify({ jsonrpc: "2.0", id: said.id, result })}\n\n`,
        );
        return;
      }
      if (name === "hang" || name === "browser_take_screenshot") return;
      const answer = {
        jsonrpc: "2.0",
        id: said.id,
        result:
          said.method === "tools/list"
            ? { tools: LISTED }
            : {
                content: [{ type: "text", text: `browser ${String(number)}` }],
              },
      };
      response.end(`event: message\ndata: ${JSON.stringify(answer)}\n\n`);
    });
  });
  await new Promise<void>((done) => {
    server.listen({ port: 0, host: "127.0.0.1" }, done);
  });
  const end = () => {
    ended.push(number);
    server.closeAllConnections();
    server.close();
  };
  const { port } = server.address() as AddressInfo;
  return { url: `http://127.0.0.1:${String(port)}/mcp`, close: end, kill: end };
}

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

const tool = (id: number, name: string) => ({
  id,
  method: "tools/call",
  params: { name },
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
        /browser stopped answering/,
      );
    }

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
    await limitedBrowser(() => pretend(1, []), 300),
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

const connect = async (url: string) =>
  (await call(url, "", { id: 1, method: "initialize" })).id;

const open = (url: string, session: string, page: string) =>
  call(url, session, {
    id: 2,
    method: "tools/call",
    params: { name: "browser_navigate", arguments: { url: page } },
  });

const end = (url: string, session: string) =>
  fetch(url, { method: "DELETE", headers: { "mcp-session-id": session } });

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
