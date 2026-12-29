import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { JSDOM } from "jsdom";
import { createElement, type FunctionComponent } from "react";
import { createServer, type ViteDevServer } from "vite";

// The box of a chat grows with what it holds, also when only its width
// changes: a narrower box wraps the question in it onto more lines.

const dom = new JSDOM("<!doctype html><body></body>");
for (const name of [
  "window",
  "document",
  "navigator",
  "Node",
  "Element",
  "HTMLElement",
  "HTMLTextAreaElement",
  "MutationObserver",
  "getComputedStyle",
] as const)
  Object.defineProperty(globalThis, name, {
    configurable: true,
    value: (dom.window as unknown as Record<string, unknown>)[name],
  });

// jsdom lays nothing out: the sizes and the watcher are pretended.
let resized = () => {};
class Watcher {
  constructor(run: () => void) {
    resized = run;
  }
  observe() {}
  disconnect() {}
}
Object.assign(globalThis, {
  IS_REACT_ACT_ENVIRONMENT: true,
  ResizeObserver: Watcher,
});

const { cleanup, render, screen } = await import("@testing-library/react");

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
    server: { middlewareMode: true, hmr: false, watch: null },
  });
});

after(async () => {
  cleanup();
  await vite.close();
});

test("the field is measured again when its width changes", async () => {
  const { PromptInputTextarea } = (await vite.ssrLoadModule(
    "/src/components/ai-elements/prompt-input.tsx",
  )) as { PromptInputTextarea: FunctionComponent<object> };
  render(
    createElement(PromptInputTextarea, {
      "aria-label": "Ask",
      text: "",
      onText: () => {},
      onSend: () => {},
    } as object),
  );
  const box = screen.getByRole<HTMLTextAreaElement>("textbox");
  let width = 500;
  let needs = 44;
  Object.defineProperty(box, "clientWidth", { get: () => width });
  Object.defineProperty(box, "scrollHeight", { get: () => needs });
  resized();
  width = 200;
  needs = 65;
  resized();
  assert.equal(box.style.height, "65px");
});
