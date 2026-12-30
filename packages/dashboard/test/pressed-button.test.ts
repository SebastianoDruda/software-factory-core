import assert from "node:assert/strict";
import { after, afterEach, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { QueryClientProvider } from "@tanstack/react-query";
import { JSDOM } from "jsdom";
import { createElement, type FunctionComponent } from "react";
import { I18nextProvider } from "react-i18next";
import { createServer, type ViteDevServer } from "vite";

// A button that sends something is busy from the press until the answer, and
// takes no second press: Run the checks, Save in Settings › AI models, taking
// a house rule away, and Take back and Put back among the finished tickets,
// mounted as in a browser with the answer held back.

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
class Watcher {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Object.assign(globalThis, {
  IS_REACT_ACT_ENVIRONMENT: true,
  ResizeObserver: Watcher,
});

const { act, cleanup, fireEvent, render, screen } =
  await import("@testing-library/react");

// Every post waits until the test answers it.
const posted: { path: string; answer: (response: Response) => void }[] = [];
// A read held back: the next one of this address waits until it is let go.
let held: { path: string; wait: Promise<void> } | undefined;
async function hold(path: string): Promise<() => void> {
  // The first read, which the page needs at once, goes through before.
  await new Promise((done) => setTimeout(done, 0));
  let release!: () => void;
  const wait = new Promise<void>((done) => {
    release = done;
  });
  held = { path, wait };
  return () => {
    held = undefined;
    release();
  };
}
globalThis.fetch = (input, init) => {
  const path = input as string;
  if (init?.method === "POST") {
    // Read again after a change: not a press, answered at once.
    if (path === "/api/work/refresh") return Promise.resolve(Response.json({}));
    return new Promise((answer) => {
      posted.push({ path, answer });
    });
  }
  if (held && path.startsWith(held.path))
    return held.wait.then(() => Response.json({}));
  return Promise.resolve(
    Response.json(path === "/api/ai/models" ? { providers: [] } : {}),
  );
};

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

afterEach(() => {
  cleanup();
  posted.length = 0;
});

type Component = FunctionComponent<Record<string, unknown>>;

async function load(path: string, name: string) {
  const loaded = await vite.ssrLoadModule(path);
  return loaded[name] as unknown;
}

async function show(component: Component, props: Record<string, unknown>) {
  const [{ i18n }, { queryClient }] = await Promise.all([
    vite.ssrLoadModule("/src/i18n/messages.ts"),
    vite.ssrLoadModule("/src/api/query.ts"),
  ]);
  render(
    createElement(I18nextProvider, {
      i18n: i18n as never,
      children: createElement(QueryClientProvider, {
        client: queryClient as never,
        children: createElement(component, props),
      }),
    }),
  );
}

// Busy right after the press, one post however often it is pressed; refused,
// it comes back and says why; answered, it is no longer busy.
async function busyUntilAnswered(name: string) {
  const button = () => screen.getByRole<HTMLButtonElement>("button", { name });
  const refused = "GitHub did not answer.";
  for (const answer of [
    Response.json({ error: refused }, { status: 500 }),
    Response.json({ refused: {} }),
  ]) {
    const before = posted.length;
    fireEvent.click(button());
    assert.equal(button().getAttribute("aria-busy"), "true");
    assert.equal(button().disabled, true);
    fireEvent.click(button());
    assert.equal(posted.length, before + 1);
    await act(async () => {
      posted.at(-1)?.answer(answer);
      await new Promise((done) => setTimeout(done, 0));
    });
    assert.equal(button().getAttribute("aria-busy"), null);
    if (!answer.ok) assert.ok(screen.getByText(refused));
  }
}

test("Run the checks is busy from the press until the card is read again", async () => {
  const useOpenLines = (await load(
    "/src/extensions/factory/open-lines.tsx",
    "useOpenLines",
  )) as (number: number, onSent: () => unknown) => unknown;
  const ReviewBox = (await load(
    "/src/extensions/factory/review-box.tsx",
    "ReviewBox",
  )) as Component;
  const panel = {
    number: 7,
    proven: null,
    verdict: null,
    said: [],
    pullRequest: null,
    openLines: { run: null, kind: null, computer: "here" },
    page: { lines: [{ result: "untried", text: "It works." }] },
  };
  const Box = () =>
    createElement(ReviewBox, {
      panel,
      onSent: () => undefined,
      open: useOpenLines(7, () => undefined),
    });
  await show(Box, {});
  await busyUntilAnswered("Run the checks");
  assert.equal(posted[0]?.path, "/api/kobble/factory/open-lines");
});

test("Save in AI models is busy until the settings are kept", async () => {
  const Card = (await load(
    "/src/features/settings/ai-models-card.tsx",
    "AIModelsCard",
  )) as Component;
  await show(Card, { group: { id: "ai", fields: [] } });
  // Something to save: another AI for the first agent.
  fireEvent.click(screen.getAllByRole("button", { name: /Codex/ })[0]!);
  await busyUntilAnswered("Save");
});

test("taking a house rule away is busy until it is gone", async () => {
  const HouseRulesList = (await load(
    "/src/extensions/explorations/expert/house-rules.tsx",
    "HouseRulesList",
  )) as Component;
  await show(HouseRulesList, {
    rules: [
      { id: "r1", text: "Keep it small.", state: "confirmed", by: "team" },
    ],
    onChanged: () => undefined,
  });
  await busyUntilAnswered("Remove this rule");
});

// "Passed on and finished" with one ticket that can be taken back or put back,
// read from the server as the Signals page does; `hold` keeps the next read
// of the list on its way, and returns how to let it arrive.
async function showFinished(one: { takeBack: boolean; back: boolean }) {
  const Finished = (await load(
    "/src/extensions/signals/finished.tsx",
    "Finished",
  )) as Component;
  const { arrangeWith } = (await vite.ssrLoadModule(
    "/src/extensions/signals/use-arrange.ts",
  )) as { arrangeWith: (onSaid: (said: string) => void) => unknown };
  const { useRead } = (await vite.ssrLoadModule("/src/api/query.ts")) as {
    useRead: (path: string, schema: unknown) => unknown;
  };
  const { z } = (await vite.ssrLoadModule("zod")) as {
    z: { unknown: () => unknown };
  };
  const said: string[] = [];
  const done = [
    { did: "card", id: "#7", title: "A wrong total", at: "a", column: null },
  ];
  const List = () => {
    useRead("/api/kobble/signals", z.unknown());
    return createElement(Finished, {
      sorting: { done: [{ ...done[0], ...one }], putAway: [] },
      arrange: arrangeWith((text) => said.push(text)),
    });
  };
  // Its link to the card needs a router.
  const { MemoryRouter } = (await import("react-router")) as unknown as {
    MemoryRouter: Component;
  };
  await show(MemoryRouter, { children: createElement(List) });
  fireEvent.click(screen.getByRole("button", { name: /Passed on/ }));
  return said;
}

for (const [name, one] of [
  ["Take back", { takeBack: true, back: false }],
  ["Put back", { takeBack: false, back: true }],
] as const)
  test(`${name} under finished is busy until the list is read again`, async () => {
    const said = await showFinished(one);
    const button = () =>
      screen.getByRole<HTMLButtonElement>("button", { name });
    const answered = async (response: Response) => {
      await act(async () => {
        posted.at(-1)?.answer(response);
        await new Promise((done) => setTimeout(done, 0));
      });
    };
    const list = await hold("/api/kobble/signals");
    fireEvent.click(button());
    fireEvent.click(button());
    assert.equal(posted.length, 1);
    assert.equal(button().getAttribute("aria-busy"), "true");
    await answered(Response.json({}));
    assert.equal(button().disabled, true, "the new list is still on its way");
    await act(async () => {
      list();
      await new Promise((done) => setTimeout(done, 0));
    });
    assert.equal(button().disabled, false);
    assert.deepEqual(said, []);

    fireEvent.click(button());
    await answered(Response.json({ error: "Not now." }, { status: 409 }));
    assert.equal(button().disabled, false);
    assert.deepEqual(said, ["Not now."]);
  });
