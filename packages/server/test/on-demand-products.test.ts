import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { run } from "@software-factory/core";

import {
  BuildLine,
  type LineTools,
} from "../src/extensions/factory/builder/build-line.ts";
import {
  pageText,
  withoutTryMark,
  writePage,
} from "../src/extensions/factory/builder/page-file.ts";
import { readPage } from "../src/extensions/factory/builder/page.ts";

import { available, copyWithShop, takeHighPlace } from "./copy-with-shop.ts";

// A card may change a product no page needs, so it is off when the card is
// tried: the step is told so, and the factory starts it when asked (968).

const SERVE = (says: string) => `const at = process.argv.indexOf("--port");
const port = at > 0 ? process.argv[at + 1] : process.env.PORT;
require("node:http").createServer((q, s) => s.end("${says}")).listen(Number(port), "127.0.0.1");
`;

const git = (cwd: string, ...args: string[]) =>
  run("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd });

// A shop with a page, and a service nothing needs, which the branch changes.
async function copyWithService(nth: number, start = "node server.js") {
  const copy = copyWithShop();
  takeHighPlace(copy, nth);
  writeFileSync(
    join(copy, "factory", "factory.json"),
    JSON.stringify({
      name: "Beta",
      kits: ["react-web-app", "other-code"],
      products: ["shop", "api"],
    }),
  );
  writeFileSync(join(copy, "shop", "server.js"), SERVE("shop"));
  writeFileSync(
    join(copy, "shop", "package.json"),
    JSON.stringify({ name: "shop", scripts: { dev: "node server.js" } }),
  );
  mkdirSync(join(copy, "api"));
  writeFileSync(
    join(copy, "api", "product.json"),
    JSON.stringify({
      id: "api",
      name: "Api",
      kind: "other-code",
      type: "backend",
      port: 4712,
      health: "/",
      commands: { start },
    }),
  );
  await git(copy, "init", "--quiet");
  await git(copy, "add", "-A");
  await git(copy, "commit", "-qm", "both");
  await git(copy, "update-ref", "refs/remotes/origin/main", "HEAD");
  writeFileSync(join(copy, "api", "server.js"), SERVE("api"));
  await git(copy, "add", "-A");
  await git(copy, "commit", "-qm", "the card");
  return copy;
}

type Env = Record<string, string>;

async function ask(env: Env, path: string) {
  const answer = await fetch(`${env.FACTORY_CHECK_RESTART_URL ?? ""}/${path}`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.FACTORY_CHECK_RESTART_TOKEN ?? ""}`,
    },
  });
  return { status: answer.status, text: await answer.text() };
}

// A step of the line, its agent doing what `work` says.
async function step(
  copy: string,
  id: "implement" | "check-feature",
  work: (prompt: string, env: Env) => Promise<void>,
) {
  const tools = {
    card: {
      number: 7,
      title: "Api",
      url: "u",
      body: "Answer.",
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
      await work(prompt, needs?.env ?? {});
      return { status: "done", text: "Done.", word: "works" };
    },
  } as unknown as LineTools;
  await new BuildLine(tools).run(
    {
      id,
      name: id,
      about: "",
      ...(id === "check-feature" ? { conversation: "own" } : {}),
    } as never,
    { report: null, round: 1 },
  );
}

const PAGE = "# Api\n\n- [x] It answers";
const UNTRIED = /## Changed, but not tried running[\s\S]*- Api/;

test("Try it is told what the card changes, has the switched-off service started, and it is stopped after", async () => {
  const copy = await copyWithService(0);
  let prompt = "";
  let address = "";
  await step(copy, "check-feature", async (told, env) => {
    prompt = told;
    const started = await ask(env, "start/api");
    assert.equal(started.status, 200, started.text);
    address = /api is running at (\S+)/.exec(started.text)?.[1] ?? "";
    assert.equal(await (await fetch(address)).text(), "api");
    assert.equal((await ask(env, "api")).status, 200);
    assert.equal((await ask(env, "start/api")).status, 409);
    assert.equal((await ask(env, "start/other")).status, 404);
    writePage(copy, 7, PAGE);
  });
  assert.match(prompt, /## What this card changes[\s\S]*`api`\): switched off/);
  assert.doesNotMatch(prompt, /`shop`\): switched off/);
  assert.match(prompt, /## Start a product[\s\S]*ids: api\./);
  await assert.rejects(fetch(address));
  assert.doesNotMatch(pageText(copy, 7), UNTRIED);
});

test("a changed service that was never started is said on the card's page", async () => {
  const copy = await copyWithService(1);
  await step(copy, "check-feature", () => {
    writePage(copy, 7, PAGE);
    return Promise.resolve();
  });
  assert.match(pageText(copy, 7), UNTRIED);
  // Kobble shows the words, never the factory's marks around them.
  const { after } = readPage(pageText(copy, 7));
  assert.match(after, UNTRIED);
  assert.doesNotMatch(after, /<!--/);
  // The factory's own part is not the agent's to carry along.
  assert.equal(withoutTryMark(pageText(copy, 7)), PAGE);
});

test("a start that fails gives the reason, and the step goes on", async () => {
  const copy = await copyWithService(2, "node missing.js");
  let reason = { status: 0, text: "" };
  await step(copy, "implement", async (prompt, env) => {
    assert.match(prompt, /`api`\): switched off/);
    reason = await ask(env, "start/api");
  });
  assert.equal(reason.status, 503);
  assert.match(reason.text, /\*\*Api\*\*[\s\S]*missing\.js/);
});
