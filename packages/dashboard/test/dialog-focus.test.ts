import assert from "node:assert/strict";
import { after, afterEach, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { JSDOM } from "jsdom";
import { createElement, type FunctionComponent, useState } from "react";
import { createServer, type ViteDevServer } from "vite";

// A window opened by a screen's own button, not by the dialog library's
// trigger: closed, the keyboard is back on that button. A window opened from
// a list that closes with it: back on the button of that list.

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

const press = (name: string) => {
  const button = screen.getByRole("button", { name });
  button.focus();
  fireEvent.click(button);
};

const escape = () => {
  fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
};

const backOn = (name: string) =>
  waitFor(() => {
    assert.equal(screen.queryAllByRole("dialog").length, 0);
    // The element itself: the page's body has the same text.
    assert.ok(document.activeElement === screen.getByRole("button", { name }));
  });

test("a closed question leaves the keyboard on its button", async () => {
  const { Confirm } = (await vite.ssrLoadModule(
    "/src/components/confirm.tsx",
  )) as typeof import("../src/components/confirm.tsx");
  const question = { title: "Reset?", lines: [], yes: "Yes", onYes: () => 0 };
  function Screen() {
    const [asked, setAsked] = useState(false);
    return createElement(
      "div",
      null,
      createElement(
        "button",
        {
          type: "button",
          onClick: () => {
            setAsked(true);
          },
        },
        "Reset",
      ),
      createElement(Confirm, {
        question: asked ? question : null,
        onClose: () => {
          setAsked(false);
        },
      }),
    );
  }
  render(createElement(Screen));

  press("Reset");
  escape();
  await backOn("Reset");

  press("Reset");
  press("market.cancel");
  await backOn("Reset");
});

// An autoFocus field takes the focus as the window is drawn, before the
// library says it opens.
test("so does a window that starts in a field of its own", async () => {
  const { Dialog, DialogContent, DialogTitle } = (await vite.ssrLoadModule(
    "/src/components/ui/dialog.tsx",
  )) as typeof import("../src/components/ui/dialog.tsx");
  const Screen: FunctionComponent = () => {
    const [open, setOpen] = useState(false);
    return createElement(
      "div",
      null,
      createElement(
        "button",
        {
          type: "button",
          onClick: () => {
            setOpen(true);
          },
        },
        "Search",
      ),
      createElement(
        Dialog,
        { open, onOpenChange: setOpen },
        createElement(
          DialogContent,
          { "aria-describedby": undefined },
          createElement(DialogTitle, null, "Search the docs"),
          createElement("input", { autoFocus: true, "aria-label": "Words" }),
        ),
      ),
    );
  };
  render(createElement(Screen));

  press("Search");
  assert.equal(document.activeElement?.getAttribute("aria-label"), "Words");
  escape();
  await backOn("Search");
});

// The row that was chosen goes with its list, so the switcher takes the
// keyboard before the window opens.
test("Add project leaves the keyboard on the project switcher", async (t) => {
  const projects = { projects: [], opening: null };
  t.mock.method(globalThis, "fetch", (address: string) =>
    Promise.resolve(
      Response.json(
        address.startsWith("/api/projects/folders")
          ? {
              path: "/home",
              parent: null,
              name: "home",
              repository: false,
              factory: false,
              folders: [],
            }
          : projects,
      ),
    ),
  );
  // The list's placing watches sizes, which this document cannot.
  Object.defineProperty(globalThis, "ResizeObserver", {
    configurable: true,
    value: class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  });
  const { ProjectPicker } = (await vite.ssrLoadModule(
    "/src/components/projects/project-picker.tsx",
  )) as typeof import("../src/components/projects/project-picker.tsx");
  const client = new QueryClient();
  client.setQueryData(["/api/projects"], projects);
  t.after(() => {
    client.clear();
  });
  render(
    createElement(
      QueryClientProvider,
      { client },
      createElement(ProjectPicker),
    ),
  );
  const list = () => screen.queryByRole("list", { name: "projects.list" });
  const addProject = async () => {
    press("projects.switch");
    press("projects.add");
    await waitFor(() => {
      assert.equal(list(), null);
      assert.ok(screen.getByRole("dialog", { name: "projects.addTitle" }));
    });
  };

  await addProject();
  escape();
  await backOn("projects.switch");

  await addProject();
  press("Close");
  await backOn("projects.switch");
});
