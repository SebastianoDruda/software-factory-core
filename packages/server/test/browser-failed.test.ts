// A browser call that gets no answer says why and whether it may have
// happened, and a browser server that has ended is started again (#1554).

import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { closeLog, openLog, readLog } from "@software-factory/core";

import { limitedBrowser, type Running } from "../src/kobble/browser-limit.ts";
import { picturesHeld } from "../src/kobble/picture-wait.ts";
import { shotsNamed } from "../src/kobble/shot-names.ts";
import { call } from "./mcp-call.ts";
import { connect, open, pretend, tool } from "./pretend-browser.ts";

// The words of a tool call's answer that is an error: sent as JSON, or as the
// last event of a stream.
function failure(said: string): string {
  const json = [...said.matchAll(/^data: (.+)$/gm)].at(-1)?.[1] ?? said;
  const { result } = JSON.parse(json) as {
    result: { isError: boolean; content: { text: string }[] };
  };
  assert.equal(result.isError, true);
  return result.content.map((one) => one.text).join("\n");
}

test("a connection cut during a call says why, and the page stays open", async () => {
  const ended: number[] = [];
  const asked: string[] = [];
  const browser = await limitedBrowser(() => pretend(1, ended, asked));
  try {
    const agent = await connect(browser.url);
    await open(browser.url, agent, "agent page");
    for (const [name, why] of [
      ["cut", /broke before it answered \(.+, \w+\)/],
      ["cut_late", /broke before it answered \(.+, \w+\)/],
      ["no_result", /broke before it answered \(the answer ended without/],
    ] as const) {
      const text = failure(
        (await call(browser.url, agent, tool(3, name))).said,
      );
      assert.match(text, why);
      assert.match(text, /may already have happened/);
    }
    assert.deepEqual(
      asked.filter((one) => one !== "browser_navigate"),
      ["cut", "cut_late", "no_result"],
    );
    assert.deepEqual(ended, []);
    assert.equal(await browser.watch()(), "agent page");
  } finally {
    browser.close();
  }
});

test("an answer whose text holds a line separator is an answer", async () => {
  const browser = await limitedBrowser(() => pretend(1, []));
  try {
    const agent = await connect(browser.url);
    const { said } = await call(browser.url, agent, tool(3, "separator"));
    assert.match(said, /first\u2028second/);
    assert.doesNotMatch(said, /broke before it answered/);
  } finally {
    browser.close();
  }
});

test("a browser that has ended is started again, and the answer says what happened", async (t) => {
  const home = mkdtempSync(join(tmpdir(), "browser-ended-"));
  openLog({ home });
  t.after(closeLog);
  const ended: number[] = [];
  const servers: Running[] = [];
  const browser = await limitedBrowser(async () => {
    const one = await pretend(servers.length + 1, ended);
    servers.push(one);
    return one;
  });
  try {
    const agent = await connect(browser.url);
    // It ends during a call, then again between two.
    const during = failure(
      (await call(browser.url, agent, tool(2, "die"))).said,
    );
    assert.match(during, /had ended.*may already have happened/);
    assert.match(
      (await call(browser.url, agent, tool(3, "snapshot"))).said,
      /browser 2/,
    );
    servers[1]?.close();
    const between = failure(
      (await call(browser.url, agent, tool(4, "snapshot"))).said,
    );
    assert.match(between, /had ended.*did not happen/);
    assert.match(
      (await call(browser.url, agent, tool(5, "snapshot"))).said,
      /browser 3/,
    );
    const lines = readLog(home, { limit: 10 });
    assert.deepEqual(
      lines.map((line) => line.what),
      ["browser.restarted", "browser.restarted"],
    );
    assert.match(lines[1]?.why ?? "", /had ended.*ECONNREFUSED/);
  } finally {
    browser.close();
  }
});

test("a browser that cannot be started says the action did not happen", async () => {
  let starts = 0;
  const browser = await limitedBrowser(() =>
    ++starts === 1 ? pretend(1, []) : Promise.reject(new Error("it stopped")),
  );
  try {
    const agent = await connect(browser.url);
    await call(browser.url, agent, tool(2, "die"));
    assert.match(
      failure((await call(browser.url, agent, tool(3, "snapshot"))).said),
      /could not be reached.*did not happen\. Try again/,
    );
  } finally {
    browser.close();
  }
});

test("a failed screenshot says why through every go-between", async () => {
  const root = mkdtempSync(join(tmpdir(), "shots-cut-"));
  const browser = await shotsNamed(
    await picturesHeld(await limitedBrowser(() => pretend(1, [])), root),
    { root, short: root, unnamed: root },
  );
  try {
    const agent = await connect(browser.url);
    // The pretend browser cuts this one as soon as it is asked.
    const said = await call(browser.url, agent, {
      id: 2,
      method: "tools/call",
      params: { name: "browser_take_screenshot", arguments: { cut: true } },
    });
    const text = failure(said.said);
    assert.match(text, /No picture was saved at .*page-.*\.png/);
    assert.match(text, /broke before it answered/);
  } finally {
    browser.close();
  }
});
