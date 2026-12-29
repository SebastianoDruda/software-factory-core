import assert from "node:assert/strict";
import { after, afterEach, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { JSDOM } from "jsdom";
import { createElement, Fragment, type FunctionComponent } from "react";
import { I18nextProvider } from "react-i18next";
import { createServer, type ViteDevServer } from "vite";

// A card in Review that cannot be merged yet says so once, with one button:
// a clash with main, a stopped merge, both, and a merge that runs; also where
// Kobble does not merge, and for a card Mimic says needs you.

const dom = new JSDOM("<!doctype html><body></body>", {
  url: "http://localhost/",
});
for (const name of [
  "window",
  "document",
  "navigator",
  "Node",
  "Element",
  "HTMLElement",
  "DocumentFragment",
  "MutationObserver",
  "NodeFilter",
  "getComputedStyle",
  "Event",
  "CustomEvent",
  "MouseEvent",
  "KeyboardEvent",
  "FocusEvent",
] as const)
  Object.defineProperty(globalThis, name, {
    configurable: true,
    value: (dom.window as unknown as Record<string, unknown>)[name],
  });
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

// Loaded once there is a document to draw into.
const { cleanup, fireEvent, render, screen, waitFor } =
  await import("@testing-library/react");

let vite: ViteDevServer;

before(async () => {
  vite = await createServer({
    configFile: false,
    root: fileURLToPath(new URL("..", import.meta.url)),
    resolve: {
      alias: { "@": fileURLToPath(new URL("../src", import.meta.url)) },
    },
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
});

after(async () => {
  await vite.close();
});

// Its pretend server is put away again: other files may share the process.
const realFetch = globalThis.fetch;
afterEach(() => {
  cleanup();
  globalThis.fetch = realFetch;
});

const card = (over: object) => ({
  number: 7,
  title: "Opening hours",
  type: "feature",
  marks: [],
  sign: null,
  conflict: false,
  merging: null,
  resolving: false,
  pullRequestState: "open",
  proven: {
    total: 2,
    failed: [],
    partly: ["**Try it** on [a phone](https://example.com)"],
    untried: [],
  },
  verdict: null,
  waitsFor: [],
  answered: null,
  builtBy: null,
  ...over,
});

const halted = {
  number: 7,
  title: "Opening hours",
  url: "",
  halt: {
    why: "timeout",
    job: "merge",
    server: null,
    tries: 0,
    minutes: 0,
    detail: "",
  },
};

// The card and what stands above the columns, as the board mounts them;
// `sent` is every request that changes something.
async function board(
  over: object,
  { stopped = false, merges = true } = {},
): Promise<[string, unknown][]> {
  const sent: [string, unknown][] = [];
  globalThis.fetch = (input, init) => {
    const path = input instanceof Request ? input.url : input.toString();
    if (init?.method === "POST" && !path.includes("refresh"))
      sent.push([path, JSON.parse(init.body as string) as unknown]);
    return Promise.resolve(Response.json({}));
  };
  const load = (path: string) =>
    vite.ssrLoadModule(`/src/${path}`) as Promise<Record<string, never>>;
  const [{ Card }, { MergesHere, StoppedCards }, { HaltedCards }, words] =
    await Promise.all([
      load("extensions/factory/board-card.tsx"),
      load("extensions/factory/card-review.tsx"),
      load("extensions/factory/halted-cards.tsx"),
      load("i18n/messages.ts"),
    ]);
  const { TooltipProvider } = await load("components/ui/tooltip.tsx");
  const part = (type: unknown, props: object) =>
    createElement(type as FunctionComponent<object>, props);
  const one = card(over);
  // Nothing is read: what the card asks of the server stays unanswered.
  const client = new QueryClient({
    defaultOptions: { queries: { enabled: false } },
  });
  const stop = new Set(stopped ? [7] : []);
  const shown = createElement(
    Fragment,
    null,
    part(HaltedCards, {
      halted: stopped ? [halted] : [],
      columns: [{ id: "review", cards: [one] }],
    }),
    part(Card, { card: one, at: 0, now: null, column: "review" }),
  );
  const wrapped = [
    [I18nextProvider, { i18n: words["i18n"] }],
    [QueryClientProvider, { client }],
    [TooltipProvider, {}],
    [MergesHere, { value: merges }],
    [StoppedCards, { value: stop }],
  ].reduceRight<ReturnType<typeof createElement>>(
    (children, [type, props]) => part(type, { ...(props as object), children }),
    shown,
  );
  render(wrapped);
  return sent;
}

// The buttons that start something: the card itself, and the title above its
// message, only open it.
const buttons = () =>
  screen
    .queryAllByRole("button")
    .filter((one) => one.tagName === "BUTTON")
    .map((one) => one.textContent)
    .filter((words) => words !== "Open card");
const says = (text: RegExp) => screen.queryAllByText(text).length;
const press = (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
};

test("a clash alone: one box on the card, and Merge only", async () => {
  const sent = await board({ conflict: true });
  assert.equal(says(/Clashes with main/), 1);
  assert.deepEqual(buttons(), ["Merge"]);
  press("Merge");
  await waitFor(() => {
    assert.match(String(sent[0]?.[0]), /factory\/merge$/);
  });
});

test("a stopped merge alone: the message and its button, none on the card", async () => {
  await board({}, { stopped: true });
  assert.equal(says(/Not merged yet: the tests ran out of time\./), 1);
  assert.equal(says(/Main has changed since/), 0);
  assert.deepEqual(buttons(), ["Merge again"]);
});

test("a stop and a clash: said once above, with one button that merges", async () => {
  const sent = await board({ conflict: true }, { stopped: true });
  assert.equal(says(/Main has changed since, and Merge settles that too\./), 1);
  assert.equal(says(/Clashes with main/), 0);
  assert.deepEqual(buttons(), ["Merge again"]);
  press("Merge again");
  await waitFor(() => {
    assert.match(String(sent[0]?.[0]), /factory\/merge$/);
  });
});

test("while the merge runs there is no box and no button to start one", async () => {
  await board({
    conflict: true,
    merging: { phase: "tests", resolve: false },
  });
  assert.equal(says(/Clashes with main/), 0);
  assert.ok(!buttons().includes("Merge"));
});

test("where Kobble doesn't merge, the one button is Resolve", async () => {
  await board({ conflict: true }, { merges: false });
  assert.deepEqual(buttons(), ["Resolve"]);
  cleanup();
  await board({ conflict: true }, { merges: false, stopped: true });
  assert.deepEqual(buttons(), ["Resolve again"]);
});

test("a clashing card Mimic says needs you asks before it merges", async () => {
  const sent = await board({
    conflict: true,
    verdict: { word: "needs you", say: "**Look** at the price." },
  });
  press("Merge");
  assert.ok(screen.getByRole("alertdialog"));
  assert.deepEqual(sent, []);
  press("Merge anyway");
  await waitFor(() => {
    assert.deepEqual(sent[0]?.[1], { number: 7, anyway: true });
  });
});

test("an open line shows its bold, and a link in it is words", async () => {
  await board({});
  assert.equal(document.querySelector("li strong")?.textContent, "Try it");
  assert.equal(document.querySelectorAll("li a").length, 0);
  assert.doesNotMatch(document.body.innerHTML, /\*\*/);
});
