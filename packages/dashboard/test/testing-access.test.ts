import assert from "node:assert/strict";
import { after, afterEach, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { QueryClientProvider } from "@tanstack/react-query";
import { JSDOM } from "jsdom";
import { createElement, type FunctionComponent } from "react";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router";
import { createServer, type ViteDevServer } from "vite";

// The Testing page before and after Start, mounted as in a browser: the empty
// page starts nothing, the box says how each app went, someone suggested can
// be left out, and when all is there one line is left.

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

// Its pretend server is put away again: other files may share the process.
const realFetch = globalThis.fetch;
afterEach(() => {
  cleanup();
  globalThis.fetch = realFetch;
});

const face = { hat: "cap", color: "blue" };
const persona = { id: "anna", name: "Anna", place: "", about: "", face };
const app = (id: string, name: string, state: string, more: object = {}) => ({
  id,
  name,
  state,
  who: null,
  why: null,
  card: null,
  ...more,
});
const access = (over: object = {}) => ({
  running: false,
  waiting: false,
  apps: [app("shop", "Shop", "open")],
  people: null,
  peopleProblem: null,
  ...over,
});

// The page as the app mounts it, the server answering with `tests`; `sent` is
// every request that was not a read.
async function open(over: object, phone?: object) {
  const sent: [string, unknown][] = [];
  globalThis.fetch = (input, init) => {
    const path = input instanceof Request ? input.url : input.toString();
    if (init?.method === "POST") {
      sent.push([path, JSON.parse(init.body as string) as unknown]);
      return Promise.resolve(
        Response.json(path.includes("factory/phone") ? phone : {}),
      );
    }
    return Promise.resolve(
      Response.json(
        path.includes("factory/phone")
          ? phone
          : { tests: [], personas: [], access: null, ...over },
      ),
    );
  };
  const load = (path: string) => vite.ssrLoadModule(path);
  const [{ TestingPage }, { queryClient }, { i18n }] = await Promise.all([
    load("/src/extensions/testing/testing-page.tsx"),
    load("/src/api/query.ts"),
    load("/src/i18n/messages.ts"),
  ]);
  (queryClient as { clear: () => void }).clear();
  const needs = phone
    ? [
        (
          (await load("/src/extensions/factory/phone-test-need.tsx")) as {
            PhoneTestNeed: unknown;
          }
        ).PhoneTestNeed,
      ]
    : [];
  render(
    createElement(I18nextProvider, {
      i18n: i18n as never,
      children: createElement(QueryClientProvider, {
        client: queryClient as never,
        children: createElement(MemoryRouter, {
          children: createElement(
            TestingPage as FunctionComponent<Record<string, unknown>>,
            { open: null, sections: [], needs },
          ),
        }),
      }),
    }),
  );
  await waitFor(() => {
    assert.ok(screen.queryAllByRole("button").length > 0);
  });
  return sent;
}

const has = (text: string | RegExp) => screen.queryByText(text) !== null;
const button = (name: string) => screen.queryByRole("button", { name });
const field = () => screen.queryByRole("button", { name: "Plan a run" });

test("opening the empty page starts nothing; Start does, and Plan a run right away passes it", async () => {
  const sent = await open({});
  assert.ok(has("See your app through other people’s eyes"));
  assert.equal(
    screen.queryAllByRole("button", { name: "Plan a run" }).length,
    0,
  );
  assert.deepEqual(sent, []);
  fireEvent.click(screen.getByRole("button", { name: "Start" }));
  await waitFor(() => {
    assert.equal(sent.length, 1);
  });
  assert.match(String(sent[0]?.[0]), /testing\/access$/);
  cleanup();

  const past = await open({});
  fireEvent.click(
    screen.getByRole("button", { name: "Plan a run right away" }),
  );
  assert.ok(field());
  assert.deepEqual(past, []);
});

test("a project with a persona sees today's page, with Check again as a quiet line", async () => {
  await open({ personas: [persona] });
  assert.ok(field());
  assert.ok(button("Check again"));
  assert.equal(has("See your app through other people’s eyes"), false);
});

test("while it looks, waits, or is done: each row says how it went", async () => {
  await open({
    access: access({
      running: true,
      waiting: true,
      apps: [app("shop", "Shop", "looking")],
    }),
  });
  assert.ok(has("Can I get in?"));
  assert.ok(has("Mimic waits until the card being built is done."));
  assert.equal(
    screen.queryAllByRole("button", { name: "Check again" }).length,
    0,
  );
  cleanup();

  await open({
    access: access({
      apps: [
        app("a", "A", "signed-in", { who: "customer" }),
        app("b", "B", "open"),
        app("c", "C", "no-sign-in", { who: "driver" }),
        app("d", "D", "broken", { why: "A blank page." }),
        app("e", "E", "untried", { why: "No claude." }),
        app("f", "F", "no-sign-in", { who: "driver", card: 12 }),
      ],
      peopleProblem: "No claude.",
    }),
  });
  for (const text of [
    "Signed in as a made-up customer",
    "Opens without signing in",
    "There is no made-up driver to sign in as",
    "Does not open",
    "A blank page.",
    "Started. Signing in waits for the AI.",
    "Card #12 is there for Bolt",
    "Suggestions wait for the AI",
    "5 things are missing",
  ])
    assert.ok(
      screen.queryAllByText(text).length > 0,
      `the page does not say “${text}”`,
    );
  assert.ok(button("Add one"));
  assert.ok(button("Let Bolt fix it"));
  assert.ok(field(), "Plan a run works also while something is missing");
});

test("someone suggested can be left out before the others are added", async () => {
  const suggested = ["Anna", "Ben"].map((name) => ({
    name,
    place: "",
    about: "",
    face,
  }));
  const sent = await open({ access: access({ people: suggested }) });
  assert.ok(button("Add 2 people"));
  fireEvent.click(screen.getByRole("button", { name: "Leave Anna out" }));
  fireEvent.click(screen.getByRole("button", { name: "Add 1 person" }));
  await waitFor(() => {
    assert.deepEqual(sent[0]?.[1], { names: ["Ben"] });
  });
});

test("when all is there, the box is one line", async () => {
  await open({ personas: [persona], access: access() });
  assert.ok(has("Mimic can use Shop, as Anna"));
  assert.ok(button("Check again"));
  assert.equal(has("Can I get in?"), false);
});

test("a phone app without a simulator has its row, with Set it up and Not on this computer", async () => {
  const sent = await open(
    { personas: [persona], access: access() },
    {
      phoneApp: true,
      dismissed: false,
      platforms: [{ platform: "android", state: "missing", missing: ["sdk"] }],
    },
  );
  await waitFor(() => {
    assert.ok(has("One thing is missing"));
  });
  assert.ok(button("Set it up"));
  fireEvent.click(screen.getByRole("button", { name: "Not on this computer" }));
  await waitFor(() => {
    assert.match(String(sent[0]?.[0]), /factory\/phone\/dismiss$/);
  });
});
