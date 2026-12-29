import assert from "node:assert/strict";
import { after, afterEach, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { QueryClientProvider } from "@tanstack/react-query";
import { JSDOM } from "jsdom";
import { createElement, type FunctionComponent } from "react";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router";
import { createServer, type ViteDevServer } from "vite";

// The Planning page with nothing open, mounted as in a browser: a page that
// never explored anything says what a person gets, one whose explorations are
// all finished shows only the quiet line, and one that is loading or could
// not be read shows neither.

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
  "HTMLInputElement",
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

afterEach(cleanup);

const row = (id: string, status: string) => ({
  id,
  title: `Idea ${id}`,
  status,
  idea: "",
  work: status === "handed-off" ? 7 : null,
  personas: [],
  signals: 0,
  things: [],
  links: [],
  line: null,
  busy: null,
  making: null,
  planned: false,
  handOff: null,
});

const view = (exploring: object[] = [], done: object[] = []) => ({
  exploring,
  done,
});

// The page as the app mounts it, the server answering with `answer` (a string
// refuses with it, null never answers).
async function open(answer: object | string | null) {
  globalThis.fetch = () => {
    if (answer === null) return new Promise<Response>(() => undefined);
    return Promise.resolve(
      typeof answer === "string"
        ? Response.json({ error: answer }, { status: 500 })
        : Response.json(answer),
    );
  };
  const load = (path: string) => vite.ssrLoadModule(path);
  const [{ ExplorationsPage }, { queryClient }, { i18n }] = await Promise.all([
    load("/src/extensions/explorations/explorations-page.tsx"),
    load("/src/api/query.ts"),
    load("/src/i18n/messages.ts"),
  ]);
  (queryClient as { clear: () => void }).clear();
  render(
    createElement(I18nextProvider, {
      i18n: i18n as never,
      children: createElement(QueryClientProvider, {
        client: queryClient as never,
        children: createElement(MemoryRouter, {
          children: createElement(ExplorationsPage as FunctionComponent),
        }),
      }),
    }),
  );
  await waitFor(() => {
    assert.ok(screen.queryByRole("heading", { level: 1 }));
  });
}

const nothingYet = () => screen.queryByText("See your idea before it is built");
const fromSignal = () =>
  screen.queryByRole("link", { name: "Explore a signal" });

test("a page that never explored anything says what a person gets", async () => {
  await open(view());
  await waitFor(() => {
    assert.ok(nothingYet());
  });
  assert.equal(fromSignal()?.getAttribute("href"), "/signals");
});

test("only finished explorations are one quiet line, which opens", async () => {
  await open(view([], [row("X-1", "handed-off"), row("X-2", "dropped")]));
  await waitFor(() => {
    assert.ok(screen.getByRole("button", { name: /1 handed off, 1 dropped/ }));
  });
  assert.equal(nothingYet(), null);
  assert.equal(fromSignal(), null);
  fireEvent.click(screen.getByRole("button", { name: /1 handed off/ }));
  assert.ok(screen.getByText("Idea X-2"));
});

test("open explorations are listed, with no empty page", async () => {
  await open(view([row("X-3", "exploring")]));
  await waitFor(() => {
    assert.ok(screen.getByText("Idea X-3"));
  });
  assert.equal(nothingYet(), null);
  assert.equal(fromSignal(), null);
});

test("a list still loading shows neither empty state", async () => {
  await open(null);
  assert.equal(nothingYet(), null);
  assert.equal(fromSignal(), null);
  assert.equal(screen.queryByText(/handed off/), null);
});

test("a list that could not be read shows the problem, no empty state", async () => {
  await open("The records cannot be read.");
  await waitFor(() => {
    assert.ok(screen.getByRole("alert"));
  });
  assert.equal(nothingYet(), null);
  assert.equal(fromSignal(), null);
});
