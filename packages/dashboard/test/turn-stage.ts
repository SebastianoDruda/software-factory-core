// The board's card with the Your turn bar above it, drawn as the board mounts
// them, for the tests that click through them.

import { after, afterEach, before } from "node:test";
import { fileURLToPath } from "node:url";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { JSDOM } from "jsdom";
import { createElement, type FunctionComponent } from "react";
import { I18nextProvider } from "react-i18next";
import { createServer, type ViteDevServer } from "vite";
import assert from "node:assert/strict";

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
export const { cleanup, fireEvent, render, screen, waitFor } =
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

export const card = (over: object) => ({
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

// A module of the page, loaded as the page builds it.
type Module<Path extends string> =
  Path extends "extensions/factory/card-review.tsx"
    ? typeof import("../src/extensions/factory/card-review.tsx")
    : Record<string, never>;
export const load = <Path extends string>(path: Path) =>
  vite.ssrLoadModule(`/src/${path}`) as Promise<Module<Path>>;
export const part = (type: unknown, props: object) =>
  createElement(type as FunctionComponent<object>, props);

// Draws inside what every part of the page needs, and the given contexts.
export async function mount(
  shown: unknown,
  contexts: [unknown, object][] = [],
) {
  const [words, { TooltipProvider }] = await Promise.all([
    load("i18n/messages.ts"),
    load("components/ui/tooltip.tsx"),
  ]);
  // Nothing is read: what a card asks of the server stays unanswered.
  const client = new QueryClient({
    defaultOptions: { queries: { enabled: false } },
  });
  const wrapped = [
    [I18nextProvider, { i18n: words["i18n"] }],
    [QueryClientProvider, { client }],
    [TooltipProvider, {}],
    ...contexts,
  ].reduceRight<unknown>(
    (children, [type, props]) => part(type, { ...(props as object), children }),
    shown,
  );
  render(wrapped as ReturnType<typeof createElement>);
}

// The card and the Your turn bar above the columns, as the board mounts them;
// `sent` is every request that changes something.
export async function board(
  over: object,
  { stopped = false, asking = false, merges = true } = {},
): Promise<[string, unknown][]> {
  const sent: [string, unknown][] = [];
  globalThis.fetch = (input, init) => {
    const path = input instanceof Request ? input.url : input.toString();
    if (init?.method === "POST" && !path.includes("refresh"))
      sent.push([path, JSON.parse(init.body as string) as unknown]);
    return Promise.resolve(Response.json({}));
  };
  const [{ Card }, { MergesHere }, { TurnBar, WithTurns }] = await Promise.all([
    load("extensions/factory/board-card.tsx"),
    load("extensions/factory/card-review.tsx"),
    load("extensions/factory/turn-bar.tsx"),
  ]);
  const one = card(over);
  const view = {
    columns: [{ id: "review", cards: [one] }],
    halted: stopped ? [halted] : [],
    waiting: asking
      ? [
          {
            number: 7,
            title: "Opening hours",
            url: "",
            text: "Which?",
            ask: null,
          },
        ]
      : [],
    stuck: [],
  };
  await mount(
    part(WithTurns, {
      view,
      children: [
        part(TurnBar, { key: "bar" }),
        part(Card, {
          key: "card",
          card: one,
          at: 0,
          now: null,
          column: "review",
        }),
      ],
    }),
    [[MergesHere, { value: merges }]],
  );
  return sent;
}

// The buttons that start something: a tile and the card itself only open it.
export const buttons = () =>
  screen
    .queryAllByRole("button")
    .filter(
      (one) => one.tagName === "BUTTON" && one.dataset["slot"] === "button",
    )
    .map((one) => one.textContent)
    .filter(Boolean);
export const says = (text: RegExp) => screen.queryAllByText(text).length;
export const press = (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
};
// Opens the card's window from the card on the board.
export const openCard = () => {
  const [shown] = screen
    .getAllByRole("button")
    .filter((one) => one.tagName === "DIV");
  assert.ok(shown);
  fireEvent.click(shown);
};
export const sentTo = async (sent: [string, unknown][], path: RegExp) => {
  await waitFor(() => {
    assert.match(String(sent[0]?.[0]), path);
  });
};
