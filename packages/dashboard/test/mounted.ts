import { after, afterEach, before } from "node:test";
import { fileURLToPath } from "node:url";

import { QueryClientProvider } from "@tanstack/react-query";
import { JSDOM } from "jsdom";
import { createElement, type FunctionComponent, useState } from "react";
import { I18nextProvider } from "react-i18next";
import { createServer, type ViteDevServer } from "vite";

// The page's boxes mounted as in a browser, for the tests of what they send
// and keep: import it first.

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
  "File",
  "FileReader",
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
class Watcher {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Object.assign(dom.window, {
  requestAnimationFrame: (run: () => void) => setTimeout(run, 0),
  cancelAnimationFrame: clearTimeout,
});
Object.assign(globalThis, {
  ResizeObserver: Watcher,
  IntersectionObserver: Watcher,
  localStorage: dom.window.localStorage,
  sessionStorage: dom.window.sessionStorage,
  IS_REACT_ACT_ENVIRONMENT: true,
  addEventListener: dom.window.addEventListener.bind(dom.window),
  removeEventListener: dom.window.removeEventListener.bind(dom.window),
});

export const { act, cleanup, fireEvent, render, screen, waitFor } =
  await import("@testing-library/react");

export let vite: ViteDevServer;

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

export const SUPPORT = {
  messages: [],
  writing: null,
  activity: null,
  problem: null,
  went: null,
  joined: null,
  handOffs: {},
};

// What the page reads, and a server that answers each send when the test says
// so.
export function server(reads: Record<string, unknown> = {}) {
  const sent: unknown[] = [];
  const waiting: ((response: Response) => void)[] = [];
  globalThis.fetch = (_input, init) => {
    if (init?.method !== "POST") {
      const read = Object.entries({
        "/api/kobble/support": SUPPORT,
        ...reads,
      }).find(([path]) => (_input as string).startsWith(path))?.[1];
      return Promise.resolve(
        read
          ? Response.json(read)
          : Response.json({ error: "" }, { status: 404 }),
      );
    }
    // Only a send waits for the test; what the window does beside it (a new
    // conversation, "planned in the window") is taken at once.
    if (!/say|begin|hand-off|group\/|support$|support\?/.test(_input as string))
      return Promise.resolve(Response.json({}));
    sent.push(JSON.parse(init.body as string));
    return new Promise((answer) => waiting.push(answer));
  };
  return {
    sent,
    accept: () => waiting.shift()?.(Response.json({})),
    refuse: () =>
      waiting.shift()?.(
        Response.json({ error: "Not let in." }, { status: 403 }),
      ),
  };
}

export const load = async (path: string, name: string) =>
  (await vite.ssrLoadModule(path))[name] as FunctionComponent<
    Record<string, unknown>
  >;

export async function shown(
  component: FunctionComponent<Record<string, unknown>>,
  props: (
    text: string,
    onText: (text: string) => void,
  ) => Record<string, unknown>,
) {
  const [{ i18n }, { queryClient }] = await Promise.all([
    vite.ssrLoadModule("/src/i18n/messages.ts"),
    vite.ssrLoadModule("/src/api/query.ts"),
  ]);
  function Held() {
    const [text, setText] = useState("");
    return createElement(component, props(text, setText));
  }
  render(
    createElement(I18nextProvider, {
      i18n: i18n as never,
      children: createElement(QueryClientProvider, {
        client: queryClient as never,
        children: createElement(Held),
      }),
    }),
  );
}

export const box = () => screen.getByRole<HTMLTextAreaElement>("textbox");
export const write = (text: string) => {
  fireEvent.change(box(), { target: { value: text } });
};
export const enter = () => {
  fireEvent.keyDown(box(), { key: "Enter" });
};
export const send = () =>
  screen.getByRole<HTMLButtonElement>("button", { name: /^Send/ });
