// The tools an agent step ends with and waits with, asked over MCP as a
// session does.

import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

import { appLog } from "../src/extensions/factory/builder/app-lines.ts";
import {
  startStepTools,
  type StepKind,
} from "../src/extensions/factory/builder/step-tools.ts";
import { waitFor } from "../src/extensions/factory/builder/wait-for.ts";

const closers: (() => Promise<unknown>)[] = [];
after(async () => {
  for (const close of closers) await close();
});

async function session(step: StepKind) {
  const copy = mkdtempSync(join(tmpdir(), "step-tools-"));
  const tools = await startStepTools({ step, copy, card: 7 });
  const client = new Client({ name: "test", version: "1" });
  await client.connect(
    new StreamableHTTPClientTransport(new URL(tools.mcp.url), {
      requestInit: { headers: tools.mcp.headers },
    }),
  );
  closers.push(() => client.close(), tools.close);
  const call = async (name: string, args: Record<string, unknown>) => {
    const answer = await client.callTool({ name, arguments: args });
    const content = answer.content as { text: string }[];
    return { text: content[0]?.text ?? "", refused: answer.isError === true };
  };
  return { copy, tools, call };
}

describe("the step tools", () => {
  it("writes the one page, its pictures named from its folder", async () => {
    const { copy, call } = await session("try");
    await call("note", { page: "# Old" });
    const picture = join(copy, "factory", "runs", "issue-7-dot.png");
    await call("note", { page: `# New\n\n![The dot](${picture})` });
    const runs = join(copy, "factory", "runs", "issue-7.md");
    assert.equal(
      readFileSync(runs, "utf8"),
      "# New\n\n![The dot](issue-7-dot.png)\n",
    );
  });

  it("ends with the step's own word, and no other", async () => {
    const { tools, call } = await session("try");
    assert.equal((await call("done", { word: "ready" })).refused, true);
    assert.equal(tools.ended(), null);
    await call("done", { word: "needs you" });
    assert.deepEqual(tools.ended(), { word: "needs you" });
  });

  it("asks with the kind, and with Kobble's own problem in general words", async () => {
    const { tools, call } = await session("build");
    await call("ask", {
      question: "Which one?\n\nTwo fit.\n\n1. This\n\n   The first.",
      kind: "decide",
      kobble_title: "A step stopped",
      kobble_what: "It stopped.",
    });
    const ended = tools.ended();
    assert.ok(ended?.word === "ask");
    assert.equal(ended.ask.question, "Which one?");
    assert.equal(ended.kobble?.title, "A step stopped");
  });
});

describe("waiting", () => {
  const clock = () => {
    let at = 0;
    return {
      now: () => at,
      wait: async (ms: number) => {
        at += ms;
      },
    };
  };

  it("comes back when words appear or go, or with what is there", async () => {
    const pages = ["Building…", "Building…", "Done: 3 cards"];
    let at = 0;
    const look = async () => pages[Math.min(at++, 2)] ?? "";
    const found = await waitFor(
      { words: "3 cards" },
      { watch: () => look, ...clock() },
    );
    assert.match(found, /^It happened after 2 s/);
    at = 0;
    const gone = await waitFor(
      { gone: "building" },
      { watch: () => look, ...clock() },
    );
    assert.match(gone, /^It happened/);
    const late = await waitFor(
      { words: "never", seconds: 3 },
      { watch: () => look, ...clock() },
    );
    assert.match(late, /^Not yet after 3 s[\s\S]*Done: 3 cards/);
    await assert.rejects(waitFor({ words: "x" }, {}), /No page is open/);
  });

  // What the browser answers, with the events it adds since it was last asked.
  const answer = (page: string, events = "") =>
    `### Page\n- Page Title: Acme\n### Snapshot\n\`\`\`yaml\n- ${page}\n\`\`\`${events}`;

  it("comes back once the page and the apps are quiet, with the log", async () => {
    const time = clock();
    // Only what changes by itself does: a clock, "3 min ago", a new event.
    const look = async () =>
      answer(
        `Stopped. ${String(time.now() / 1000)} s, 0:${String(10 + (time.now() % 7))}`,
        `\n### Events\n- New console entries: log#L${String(time.now())}`,
      );
    const said = await waitFor(
      { words: "Done", gone: "Stopped", seconds: 600 },
      { watch: () => look, apps: () => [app], ...time },
    );
    // Both asked: either would end it, so both are still missing.
    assert.match(
      said,
      /^Nothing has changed for 90 s, and the words are not there and the words have not gone \(waited 90 s\)/,
    );
    assert.match(said, /The page now:[\s\S]*Stopped[\s\S]*cannot find module/);
  });

  it("waits the time asked while the page or an app's lines still change", async () => {
    for (const changing of ["page", "lines"]) {
      const time = clock();
      const step = () => String(Math.floor(time.now() / 60_000));
      const look = async () =>
        answer(changing === "page" ? `Part ${step()} of many` : "Working");
      const apps = () => [
        { ...app, lines: [changing === "lines" ? `part ${step()}` : "up"] },
      ];
      const said = await waitFor(
        { words: "never", seconds: 300 },
        { watch: () => look, apps, ...time },
      );
      assert.match(said, /^Not yet after 300 s/);
    }
  });

  it("waits for an address on this computer only, and for a card's column", async () => {
    const server = createServer((_request, response) => response.end("ok"));
    await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
    closers.push(async () => server.close());
    const { port } = server.address() as AddressInfo;
    assert.match(
      await waitFor({ address: `http://127.0.0.1:${String(port)}/` }, {}),
      /It answers 200/,
    );
    await assert.rejects(
      async () => waitFor({ address: "http://example.com/" }, {}),
      /on this computer/,
    );
    const columns = ["Building", "Review"];
    let at = 0;
    const found = await waitFor(
      { card: 3, column: "review" },
      { column: async () => columns[at++] ?? "Review", ...clock() },
    );
    assert.match(found, /in Review/);
  });

  it("ends with what it saw last when the page can no longer be read", async () => {
    let read = 0;
    const look = async () => {
      read += 1;
      if (read > 2) throw new Error("it answered 404: Session not found");
      return `Part ${String(read)} of 9`;
    };
    const said = await waitFor(
      { words: "Done", seconds: 600 },
      { watch: () => look, apps: () => [app], ...clock() },
    );
    assert.match(
      said,
      /^Not yet after 4 s, the page can no longer be read: it answered 404: Session not found/,
    );
    assert.match(said, /saw\. The page then:\nPart 2 of 9[\s\S]*find module/);
  });

  it("goes on after a reading or two that fail, and answers without any", async () => {
    const pages = ["a", null, null, "Done"];
    let at = 0;
    const look = async () => {
      const page = pages[at++];
      if (!page) throw new Error("not now");
      return page;
    };
    assert.match(
      await waitFor({ words: "done" }, { watch: () => look, ...clock() }),
      /^It happened after 3 s/,
    );
    const lost = async (): Promise<string> => {
      throw new Error("gone");
    };
    assert.match(
      await waitFor({ gone: "x" }, { watch: () => lost, ...clock() }),
      /can no longer be read: gone\n\nIt saw nothing/,
    );
    const column = async () => {
      if (at++ > 4) throw new Error("GitHub is out of reach");
      return "Building";
    };
    assert.match(
      await waitFor({ card: 3, column: "review" }, { column, ...clock() }),
      /the card can no longer be read[\s\S]*The card was in Building on the team's board\./,
    );
  });

  const app = {
    id: "page",
    name: "The page",
    ports: [0],
    lines: ["Error: cannot find module"],
  };

  it("pauses when only a time is named, never longer than 30 seconds", async () => {
    const time = clock();
    assert.equal(await waitFor({ seconds: 5 }, time), "Paused for 5 s.");
    assert.equal(await waitFor({ seconds: 300 }, time), "Paused for 30 s.");
    assert.equal(time.now(), 35_000);
    await assert.rejects(waitFor({ card: 3, seconds: 5 }, time), /Say what/);
    await assert.rejects(waitFor({}, time), /Say what/);
  });

  it("gives up after a minute on an address where nothing runs", async () => {
    const gone = createServer();
    await new Promise<void>((done) => gone.listen(0, "127.0.0.1", done));
    const { port } = gone.address() as AddressInfo;
    await new Promise((done) => gone.close(done));
    const apps = () => [{ ...app, ports: [port] }];
    for (const host of ["127.0.0.1", "localhost"]) {
      const said = await waitFor(
        { address: `http://${host}:${String(port)}/`, seconds: 300 },
        { apps, ...clock() },
      );
      assert.match(said, /^Not yet after 60 s\. Nothing is running there yet/);
      assert.match(said, /may still be starting[\s\S]*cannot find module/);
    }
  });

  it("keeps waiting for an app that is there but does not answer", async () => {
    const server = createServer((request) => request.socket.destroy());
    await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
    closers.push(async () => server.close());
    const { port } = server.address() as AddressInfo;
    const said = await waitFor(
      { address: `http://127.0.0.1:${String(port)}/`, seconds: 90 },
      clock(),
    );
    assert.equal(said, "Not yet after 90 s. It does not answer.");
  });

  it("brings what the apps wrote when a wait on the page gives up", async () => {
    const said = await waitFor(
      { words: "never", seconds: 1 },
      { watch: () => async () => "Building", apps: () => [app], ...clock() },
    );
    assert.match(said, /The page \(`page`\) last wrote:[\s\S]*find module/);
  });

  it("reads what an app wrote whenever asked, and says when there is none", async () => {
    const { call } = await session("build");
    assert.match((await call("app_log", {})).text, /started no app/);
    assert.match(appLog([app], "page"), /cannot find module/);
    assert.match(appLog([app], "other"), /It started: page\./);
    assert.match(appLog([{ ...app, lines: [] }]), /has written nothing/);
  });
});
