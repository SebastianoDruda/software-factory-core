import assert from "node:assert/strict";
import { after, afterEach, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { QueryClientProvider } from "@tanstack/react-query";
import { JSDOM } from "jsdom";
import { createElement, type FunctionComponent } from "react";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router";
import { createServer, type ViteDevServer } from "vite";

// The Signals page with nothing on it, mounted as in a browser: a page that
// never had anything says what it is for, one that sorted everything is
// quiet, one that could not load shows the problem; and opening it only reads.
// And what the page's Watch tells the sidebar while a sort goes on.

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

const view = (over: object = {}, connected = false) => ({
  signals: [],
  counts: { waiting: 0 },
  heard: false,
  sync: {
    connected,
    address: null,
    last: null,
    next: null,
    problem: null,
  },
  tests: [],
  interviews: [],
  sorting: {
    sorting: false,
    at: null,
    groups: [],
    done: [],
    unsorted: [],
    problem: null,
  },
  ...over,
});

// The page as the app mounts it, the server answering with `signals` (or,
// for a string, refusing with it). `asked` is every request it made.
async function open(signals: object | string, testing = true) {
  const asked: string[] = [];
  globalThis.fetch = (input, init) => {
    const path = input instanceof Request ? input.url : input.toString();
    asked.push(`${init?.method ?? "GET"} ${path.split("?")[0] ?? ""}`);
    if (path.includes("/personas"))
      return Promise.resolve(Response.json({ personas: [] }));
    return Promise.resolve(
      typeof signals === "string"
        ? Response.json({ error: signals }, { status: 500 })
        : Response.json(signals),
    );
  };
  const load = (path: string) => vite.ssrLoadModule(path);
  const [{ SignalsPage }, { queryClient }, { i18n }] = await Promise.all([
    load("/src/extensions/signals/signals-page.tsx"),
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
          children: createElement(
            SignalsPage as FunctionComponent<Record<string, unknown>>,
            {
              open: null,
              app: "Acme",
              testing,
            },
          ),
        }),
      }),
    }),
  );
  await waitFor(() => {
    assert.ok(
      screen.queryByRole("heading", { level: 1 }) ??
        screen.queryByRole("alert"),
    );
  });
  return asked;
}

const nothingYet = () => screen.queryByText("Hear what people need") !== null;
const button = (name: string) => screen.queryAllByRole("button", { name });

test("a page that never had anything says what it is for, and opening it only reads", async () => {
  const asked = await open(view());
  assert.ok(nothingYet());
  assert.equal(button("Add interviews or notes").length, 1);
  assert.equal(
    screen.getByRole("link", { name: "Send Mimic in" }).getAttribute("href"),
    "/testing",
  );
  assert.equal(button("Connect the live app").length, 1);
  assert.ok(asked.length > 0);
  assert.deepEqual(
    asked.filter((one) => !one.startsWith("GET ")),
    [],
  );
});

test("Add opens the popup, and the live app's way opens and closes", async () => {
  await open(view());
  fireEvent.click(
    screen.getByRole("button", { name: "Add interviews or notes" }),
  );
  assert.ok(screen.getByRole("dialog"));
  cleanup();

  await open(view());
  fireEvent.click(screen.getByRole("button", { name: "Connect the live app" }));
  assert.ok(screen.getByText("Connect your app"));
  assert.equal(nothingYet(), false);
  fireEvent.click(screen.getByRole("button", { name: "Back" }));
  assert.ok(nothingYet());
});

test("without Testing there is no Mimic to send; once connected, nothing to connect", async () => {
  await open(view(), false);
  assert.ok(nothingYet());
  assert.equal(
    screen.queryAllByRole("link", { name: "Send Mimic in" }).length,
    0,
  );
  cleanup();

  await open(view({}, true));
  assert.ok(nothingYet());
  assert.equal(button("Connect the live app").length, 0);
  assert.ok(button("Sync now").length > 0);
});

test("all sorted is one quiet line, and the empty page does not come back", async () => {
  await open(view({ heard: true }));
  assert.equal(nothingYet(), false);
  assert.ok(screen.getByText("All quiet"));
  assert.equal(button("Add interviews or notes").length, 1);
  cleanup();

  await open(view({ heard: true }, true));
  assert.equal(nothingYet(), false);
  assert.ok(screen.getByRole("button", { name: "See handled signals" }));
});

test("personas in a test show in place of the empty page", async () => {
  const persona = {
    id: "T-0001",
    persona: "P-1",
    name: "Robin",
    face: { hat: "cap", color: "blue" },
    status: "running",
    doing: null,
  };
  await open(view({ tests: [persona] }));
  assert.equal(nothingYet(), false);
  assert.ok(screen.getByText("Robin"));
});

test("a page that could not load shows the problem, not the empty page", async () => {
  await open("The records cannot be read.");
  await waitFor(() => {
    assert.ok(screen.getByRole("alert"));
  });
  assert.match(document.body.textContent, /records cannot be read/);
  assert.equal(nothingYet(), false);
});

test("Sieve is reported at work while a sort goes on, also with nothing left", async () => {
  const empty = view();
  globalThis.fetch = () =>
    Promise.resolve(
      Response.json({
        ...empty,
        sorting: { ...empty.sorting, sorting: true },
      }),
    );
  const load = (path: string) => vite.ssrLoadModule(path);
  const [{ signals }, { queryClient }, { i18n }, meet] = await Promise.all([
    load("/src/extensions/signals/index.tsx"),
    load("/src/api/query.ts"),
    load("/src/i18n/messages.ts"),
    load("/src/lib/meet.ts"),
  ]);
  const [page] = (signals as { pages: { Watch: FunctionComponent }[] }).pages;
  assert.ok(page);
  (queryClient as { clear: () => void }).clear();
  render(
    createElement(I18nextProvider, {
      i18n: i18n as never,
      children: createElement(QueryClientProvider, {
        client: queryClient as never,
        children: createElement(page.Watch),
      }),
    }),
  );
  await waitFor(() => {
    const { sorter } = (
      meet as { reportsNow: () => { sorter?: { now: string | null } } }
    ).reportsNow();
    assert.equal(sorter?.now, "Sorting signals");
  });
});
