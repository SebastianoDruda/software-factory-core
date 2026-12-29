import assert from "node:assert/strict";
import { after, afterEach, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { JSDOM } from "jsdom";
import { createElement, type FunctionComponent } from "react";
import { I18nextProvider } from "react-i18next";
import { createServer, type ViteDevServer } from "vite";

// The answers under a question with their own idea as the last row, mounted
// as in a browser: what goes out with Send, what a number key does, and that
// nothing typed or ticked is lost when sending fails.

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
  "getComputedStyle",
  "Event",
  "KeyboardEvent",
  "MouseEvent",
  "FocusEvent",
] as const)
  Object.defineProperty(globalThis, name, {
    configurable: true,
    value: (dom.window as unknown as Record<string, unknown>)[name],
  });
// The number keys listen on the window.
Object.assign(globalThis, {
  IS_REACT_ACT_ENVIRONMENT: true,
  addEventListener: dom.window.addEventListener.bind(dom.window),
  removeEventListener: dom.window.removeEventListener.bind(dom.window),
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

type Sent = [string[], string | undefined];

async function open(several: boolean) {
  const sent: Sent[] = [];
  const [{ Choices }, { i18n }] = await Promise.all([
    vite.ssrLoadModule("/src/components/ai-elements/choices.tsx"),
    vite.ssrLoadModule("/src/i18n/messages.ts"),
  ]);
  const shown = (onTheWay: boolean) =>
    createElement(I18nextProvider, {
      i18n: i18n as never,
      children: createElement(
        Choices as FunctionComponent<Record<string, unknown>>,
        {
          choices: [{ label: "Owners" }, { label: "Staff" }],
          several,
          keys: true,
          own: true,
          sent: onTheWay ? ["Owners"] : null,
          onAnswer: (picked: string[], words?: string) => {
            sent.push([picked, words]);
          },
        },
      ),
    });
  const page = render(shown(false));
  const field = screen.getByRole<HTMLTextAreaElement>("textbox", {
    name: "Your own idea…",
  });
  return {
    sent,
    field,
    write: (text: string) => {
      fireEvent.change(field, { target: { value: text } });
    },
    onTheWay: (on: boolean) => {
      page.rerender(shown(on));
    },
  };
}

const button = (name: RegExp) =>
  screen.getByRole<HTMLButtonElement>("button", { name });

test("ticked answers and their own idea go together, and count in Send", async () => {
  const at = await open(true);
  assert.equal(button(/^Send$/).disabled, true);
  fireEvent.click(button(/Owners/));
  at.write("There is more to it");
  fireEvent.click(button(/^Send 2$/));
  assert.deepEqual(at.sent, [[["Owners"], "There is more to it"]]);
  // Emptied, it is ticked no more.
  at.write("  ");
  assert.ok(button(/^Send 1$/));
});

test("their own words alone can be sent, with one to pick and with several", async () => {
  const one = await open(false);
  assert.equal(screen.queryAllByRole("button", { name: "Send" }).length, 0);
  one.write("Neither");
  fireEvent.keyDown(one.field, { key: "Enter" });
  fireEvent.click(button(/^Send$/));
  assert.deepEqual(one.sent, [
    [[], "Neither"],
    [[], "Neither"],
  ]);
  cleanup();
  const several = await open(true);
  several.write("Neither");
  fireEvent.click(button(/^Send 1$/));
  assert.deepEqual(several.sent, [[[], "Neither"]]);
});

test("a number typed in the field picks nothing; its own number goes there", async () => {
  const at = await open(false);
  assert.equal(fireEvent.keyDown(at.field, { key: "2" }), true);
  assert.deepEqual(at.sent, []);
  fireEvent.keyDown(document.body, { key: "3" });
  assert.ok(document.activeElement === at.field, "the field has the focus");
});

test("what was ticked and typed is still there after sending failed", async () => {
  const at = await open(true);
  fireEvent.click(button(/Owners/));
  at.write("And more");
  at.onTheWay(true);
  at.onTheWay(false);
  assert.equal(at.field.value, "And more");
  assert.equal(button(/Owners/).getAttribute("aria-pressed"), "true");
});
