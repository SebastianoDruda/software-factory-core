import assert from "node:assert/strict";
import { after, afterEach, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { JSDOM } from "jsdom";
import { createElement, type FunctionComponent, type ReactNode } from "react";
import { createServer, type ViteDevServer } from "vite";

// Settings › Language shows what is saved: the language changes once the
// factory has saved the choice, and a choice that could not be saved is said.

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

// The card as the app mounts it, the factory answering a choice with `save`.
async function open(save: () => Promise<Response>) {
  globalThis.fetch = (_address, sent) => {
    if (!sent?.method)
      return Promise.resolve(Response.json({ choice: "browser" }));
    return typeof sent.body === "string" && sent.body.includes('"choice"')
      ? save()
      : Promise.resolve(Response.json({}));
  };
  const [{ LanguageProvider }, { LanguageCard }] = await Promise.all([
    vite.ssrLoadModule("/src/i18n/use-t.tsx"),
    vite.ssrLoadModule("/src/features/settings/language-card.tsx"),
  ]);
  render(
    createElement(
      LanguageProvider as FunctionComponent<{ children?: ReactNode }>,
      null,
      createElement(LanguageCard as FunctionComponent),
    ),
  );
}

const choice = (name: string | RegExp) =>
  screen.getByRole<HTMLButtonElement>("button", { name });
const picked = (name: string | RegExp) =>
  choice(name).getAttribute("aria-pressed") === "true";

// What stays when a choice could not be saved, and what is said.
async function notSaved(said: string) {
  await waitFor(() => {
    assert.match(screen.getByRole("alert").textContent, /Not saved/);
  });
  assert.ok(screen.getByRole("alert").textContent.includes(said));
  assert.equal(picked(/As the browser/), true);
  assert.equal(picked("Deutsch"), false);
  assert.equal(document.documentElement.lang, "en");
  assert.equal(choice("Deutsch").disabled, false);
}

test("a refused choice is said, with the factory's reason", async () => {
  await open(() =>
    Promise.resolve(
      Response.json({ error: "The disk is full." }, { status: 500 }),
    ),
  );
  fireEvent.click(choice("Deutsch"));
  await notSaved("The disk is full.");
});

test("with the factory out of reach, it says so in plain words", async () => {
  await open(() => Promise.reject(new TypeError("Failed to fetch")));
  fireEvent.click(choice("Deutsch"));
  await notSaved("The factory did not answer.");
});

test("the language changes once saved, the choices locked till then", async () => {
  const answers: ((response: Response) => void)[] = [];
  await open(
    () =>
      new Promise((done) => {
        answers.push(done);
      }),
  );
  fireEvent.click(choice("Deutsch"));
  await waitFor(() => {
    assert.equal(choice("Deutsch").getAttribute("aria-busy"), "true");
  });
  assert.equal(choice("Italiano").disabled, true);
  assert.equal(picked("Deutsch"), false);
  assert.equal(document.documentElement.lang, "en");
  for (const answer of answers) answer(Response.json({}));
  await waitFor(() => {
    assert.equal(picked("Deutsch"), true);
  });
  assert.equal(document.documentElement.lang, "de");
  assert.equal(screen.queryByRole("alert"), null);
});
