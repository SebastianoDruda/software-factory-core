import assert from "node:assert/strict";
import { after, afterEach, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { QueryClientProvider } from "@tanstack/react-query";
import { JSDOM } from "jsdom";
import { createElement, type FunctionComponent } from "react";
import { I18nextProvider } from "react-i18next";
import { createServer, type ViteDevServer } from "vite";

// A chat whose kobold could not answer says why under the question, with
// Try again: Sprocket's and the one during setup, mounted as in a browser.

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
  "HTMLTextAreaElement",
  "HTMLInputElement",
  "DocumentFragment",
  "MutationObserver",
  "NodeFilter",
  "getComputedStyle",
  "Event",
  "CustomEvent",
  "KeyboardEvent",
  "MouseEvent",
  "FocusEvent",
] as const)
  Object.defineProperty(globalThis, name, {
    configurable: true,
    value: (dom.window as unknown as Record<string, unknown>)[name],
  });
// The chat's scrolling watches sizes, which jsdom has none of.
class Watcher {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Object.assign(globalThis, {
  IS_REACT_ACT_ENVIRONMENT: true,
  ResizeObserver: Watcher,
  IntersectionObserver: Watcher,
  addEventListener: dom.window.addEventListener.bind(dom.window),
  removeEventListener: dom.window.removeEventListener.bind(dom.window),
});
Object.assign(dom.window, {
  requestAnimationFrame: (run: () => void) => setTimeout(run, 0),
  cancelAnimationFrame: clearTimeout,
});

const { cleanup, fireEvent, render, screen } =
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

const QUESTION = "How do I start a build?";
const MISSING =
  "Claude Code is not on this computer. Install it from claude.com/code and sign in, then try again.";

// The server: what Sprocket's chat reads, and what was pressed.
const posted: string[] = [];
globalThis.fetch = (input, init) => {
  const path = input as string;
  if (init?.method === "POST") {
    posted.push(path);
    return Promise.resolve(Response.json({}));
  }
  return Promise.resolve(
    Response.json({
      messages: [{ from: "you", text: QUESTION }],
      writing: null,
      activity: null,
      problem: MISSING,
      went: null,
      joined: null,
      handOffs: {},
    }),
  );
};

async function shown(
  path: string,
  name: string,
  props: Record<string, unknown>,
) {
  const [{ i18n }, { queryClient }, loaded] = await Promise.all([
    vite.ssrLoadModule("/src/i18n/messages.ts"),
    vite.ssrLoadModule("/src/api/query.ts"),
    vite.ssrLoadModule(path),
  ]);
  render(
    createElement(I18nextProvider, {
      i18n: i18n as never,
      children: createElement(QueryClientProvider, {
        client: queryClient as never,
        children: createElement(
          loaded[name] as FunctionComponent<Record<string, unknown>>,
          props,
        ),
      }),
    }),
  );
}

// The line under the question, and Try again pressed.
async function saysWhyAndAsksAgain(route: string) {
  const line = await screen.findByRole("alert");
  assert.match(line.textContent, /Claude Code is not on this computer/);
  assert.match(line.textContent, /Install it/);
  assert.ok(screen.getByText(QUESTION));
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  assert.equal(posted.at(-1), route);
}

test("Sprocket's chat says why it could not answer, with Try again", async () => {
  await shown("/src/features/support/sprocket-input.tsx", "AskFeed", {
    thread: { step: "ask", lines: [] },
    page: "factory",
  });
  await saysWhyAndAsksAgain("/api/kobble/support/again");
});

test("the setup coach's chat says why it could not answer, with Try again", async () => {
  const { idleCall } = (await vite.ssrLoadModule(
    "/src/lib/voice/call-state.ts",
  )) as { idleCall: () => unknown };
  const state = idleCall();
  await shown("/src/features/setup/coach/coach-sprocket.tsx", "CoachSprocket", {
    call: { subscribe: () => () => undefined, current: () => state },
    coach: {
      messages: [{ from: "owner", text: QUESTION }],
      writing: null,
      working: false,
      problem: MISSING,
      phase: "plan",
      draft: { cards: [] },
    },
  });
  fireEvent.keyDown(window, { key: "j", metaKey: true });
  await saysWhyAndAsksAgain("/api/setup/again");
});
