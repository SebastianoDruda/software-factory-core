import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { run } from "@software-factory/core";

import {
  BuildLine,
  type LineTools,
} from "../src/extensions/factory/builder/build-line.ts";

import { available, copyWithShop, takeHighPlace } from "./copy-with-shop.ts";

// Implement gets the copy's products started by the factory, as the feature
// check does: left to start them itself, the builder was often refused and
// handed over changes nobody had seen (#722).

const SERVE = `const at = process.argv.indexOf("--port");
const port = at > 0 ? process.argv[at + 1] : process.env.PORT;
require("node:http").createServer((q, s) => s.end("shop")).listen(Number(port), "127.0.0.1");
`;

async function shopRepo(dev: string, nth: number): Promise<string> {
  const copy = copyWithShop();
  takeHighPlace(copy, nth);
  writeFileSync(join(copy, "shop", "server.js"), SERVE);
  writeFileSync(
    join(copy, "shop", "package.json"),
    JSON.stringify({ name: "shop", scripts: { dev } }),
  );
  await run("git", ["init", "--quiet"], { cwd: copy });
  await run("git", ["add", "-A"], { cwd: copy });
  await run(
    "git",
    ["-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "shop"],
    { cwd: copy },
  );
  // Where the branch left main: what Implement built is read against it.
  await run("git", ["update-ref", "refs/remotes/origin/main", "HEAD"], {
    cwd: copy,
  });
  return copy;
}

type Seen = {
  prompt: string;
  needs: Parameters<LineTools["agent"]>[3];
  page: string | null;
  restarted: number | null;
};

// The Implement step of the line, with an agent that opens the address it
// is given and uses the restart it is offered.
async function implement(copy: string): Promise<Seen> {
  const { seen, outcome } = await implementing(copy);
  assert.equal(outcome.kind, "pass");
  return seen;
}

async function implementing(copy: string, more: Partial<LineTools> = {}) {
  const seen: Seen = {
    prompt: "",
    needs: undefined,
    page: null,
    restarted: null,
  };
  const tools = {
    card: {
      number: 7,
      title: "List",
      url: "u",
      body: "Show the list.",
      thread: [],
      stage: "todo",
      labels: [],
    },
    at: { name: "build", build: () => Promise.resolve({ path: copy }) },
    available,
    codeHost: { baseBranch: () => Promise.resolve("main") },
    onActivity: () => {},
    say: () => Promise.resolve(),
    agent: async (...[prompt, , , needs]: Parameters<LineTools["agent"]>) => {
      seen.prompt = prompt;
      seen.needs = needs;
      const address = /running at (\S+?),/.exec(prompt)?.[1];
      if (address) seen.page = await (await fetch(address)).text();
      const url = needs?.env?.FACTORY_CHECK_RESTART_URL;
      if (url) {
        const answer = await fetch(`${url}/shop`, {
          method: "POST",
          headers: {
            authorization: `Bearer ${needs.env?.FACTORY_CHECK_RESTART_TOKEN ?? ""}`,
          },
        });
        seen.restarted = answer.status;
      }
      return { status: "done", text: "Built." };
    },
    ...more,
  } as unknown as LineTools;
  const step = { id: "implement", name: "Implement" };
  const outcome = await new BuildLine(tools).run(step as never, {
    report: null,
    round: 1,
  });
  return { seen, outcome };
}

test("Implement is given the copy's product already running, with its address and a restart", async () => {
  const seen = await implement(await shopRepo("node server.js", 0));
  assert.equal(seen.page, "shop");
  assert.equal(seen.restarted, 200);
  assert.match(seen.prompt, /Never start them yourself/);
  assert.match(seen.prompt, /## Restart a product/);
  // The check's own parts are not the builder's.
  assert.doesNotMatch(seen.prompt, /`try_it`/);
  assert.ok(
    seen.prompt.indexOf("Your copy's products") <
      seen.prompt.indexOf("## Your answer"),
  );
  // Building never waits on a browser.
  assert.equal(seen.needs?.browser, false);
});

test("a product that does not start does not stop Implement once the card built something: it is told why and to say what it could not see", async () => {
  const copy = await shopRepo("node missing.js", 1);
  writeFileSync(join(copy, "shop", "list.js"), "");
  await run("git", ["add", "-A"], { cwd: copy });
  await run(
    "git",
    ["-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "list"],
    { cwd: copy },
  );
  const seen = await implement(copy);
  assert.match(seen.prompt, /## Your copy's products did not start/);
  assert.match(seen.prompt, /\*\*Shop\*\*/);
  assert.match(seen.prompt, /missing\.js/);
  assert.match(seen.prompt, /leave open on your page/);
  assert.doesNotMatch(seen.prompt, /the check did not run/);
  assert.doesNotMatch(seen.prompt, /npm run dev/);
});

test("main that does not start by itself is repaired first: no agent works, and the card waits", async () => {
  const did: string[] = [];
  const { seen, outcome } = await implementing(
    await shopRepo("node missing.js", 2),
    {
      cards: {
        list: () => Promise.resolve([]),
        create: (title: string, text: string) => {
          did.push(title);
          assert.match(text, /missing\.js/);
          return Promise.resolve({ number: 100 });
        },
        dependOn: (number: number, on: number) => {
          did.push(`${String(number)} waits for ${String(on)}`);
          return Promise.resolve();
        },
        move: (number: number, stage: string) => {
          did.push(`${String(number)} to ${stage}`);
          return Promise.resolve();
        },
      } as unknown as LineTools["cards"],
    },
  );
  assert.equal(outcome.kind, "left");
  assert.equal(seen.prompt, "");
  assert.deepEqual(did, [
    "Repair: the products don't start on a fresh copy",
    "7 waits for 100",
    "7 to todo",
  ]);
});
