import assert from "node:assert/strict";
import { after, afterEach, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { QueryClientProvider } from "@tanstack/react-query";
import { JSDOM } from "jsdom";
import { createElement, type FunctionComponent, useState } from "react";
import { I18nextProvider } from "react-i18next";
import { toast } from "sonner";
import { createServer, type ViteDevServer } from "vite";

import { withoutSent } from "../src/lib/one-at-a-time.ts";

// The boxes that send words, mounted as in a browser: nothing typed or
// attached is lost when the send is refused, an accepted one empties the box,
// and pressing twice sends once.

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
Object.assign(globalThis, {
  IS_REACT_ACT_ENVIRONMENT: true,
  addEventListener: dom.window.addEventListener.bind(dom.window),
  removeEventListener: dom.window.removeEventListener.bind(dom.window),
});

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

// A server that answers each send when the test says so.
function server() {
  const sent: unknown[] = [];
  const waiting: ((response: Response) => void)[] = [];
  globalThis.fetch = (_input, init) => {
    if (init?.method !== "POST")
      return Promise.resolve(Response.json({ error: "" }, { status: 404 }));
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

const load = async (path: string, name: string) =>
  (await vite.ssrLoadModule(path))[name] as FunctionComponent<
    Record<string, unknown>
  >;

async function shown(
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

const box = () => screen.getByRole<HTMLTextAreaElement>("textbox");
const write = (text: string) => {
  fireEvent.change(box(), { target: { value: text } });
};
const enter = () => {
  fireEvent.keyDown(box(), { key: "Enter" });
};
const send = () =>
  screen.getByRole<HTMLButtonElement>("button", { name: /^Send/ });

test("what was added after the sent words stays, an edit keeps it all", () => {
  assert.equal(withoutSent("a question", "a question"), "");
  assert.equal(withoutSent("a question and more", "a question"), "and more");
  assert.equal(withoutSent("another one", "a question"), "another one");
  assert.equal(withoutSent("typed meanwhile", ""), "typed meanwhile");
});

test("Sprocket's window keeps a refused question and its picture", async () => {
  const at = server();
  const Input = await load("/src/features/support/sprocket-input.tsx", "Input");
  await shown(Input, (text, onText) => ({
    page: "factory",
    thread: { step: "ask" },
    text,
    onText,
  }));
  write("How do I add a card?");
  const file = new File(["x"], "shot.png", { type: "image/png" });
  fireEvent.paste(box(), { clipboardData: { files: [file] } });
  await screen.findByRole("img");

  enter();
  enter();
  assert.equal(at.sent.length, 1, "Enter twice sends once");
  assert.equal(send().disabled, true);
  at.refuse();
  assert.match((await screen.findByRole("alert")).textContent, /Not let in/);
  assert.equal(box().value, "How do I add a card?");
  assert.ok(screen.getByRole("img"));
  assert.ok(document.querySelector("[data-unsent]"));

  await waitFor(() => {
    assert.equal(send().disabled, false);
  });
  enter();
  at.accept();
  await waitFor(() => {
    assert.equal(box().value, "");
  });
  assert.equal(screen.queryByRole("img"), null);
  assert.equal(screen.queryByRole("alert"), null);
});

test("a tapped example question that is refused says why, until one is sent", async () => {
  const at = server();
  const feed = await load(
    "/src/features/support/sprocket-input.tsx",
    "AskFeed",
  );
  await shown(feed, () => ({
    page: "home",
    thread: { step: "ask", thinking: false, lines: [{}] },
  }));
  const tap = () => {
    fireEvent.click(screen.getByText("What is a persona?"));
  };
  // No message box on the screen: the reason pops up.
  tap();
  at.refuse();
  await waitFor(() => {
    assert.equal(toast.getHistory().length, 1);
  });

  // The box says it once it is there, and drops it with the next send.
  const Input = await load("/src/features/support/sprocket-input.tsx", "Input");
  await shown(Input, (text, onText) => ({
    page: "home",
    thread: { step: "ask" },
    text,
    onText,
  }));
  assert.match(screen.getByRole("alert").textContent, /Not let in/);
  tap();
  at.accept();
  await waitFor(() => {
    assert.equal(screen.queryByRole("alert"), null);
  });
  assert.equal(toast.getHistory().length, 1);
});

test("the setup coach's box keeps a refused answer", async () => {
  const Answer = await load(
    "/src/features/setup/coach/answer-box.tsx",
    "Answer",
  );
  const { idleCall } = (await vite.ssrLoadModule(
    "/src/lib/voice/call-state.ts",
  )) as { idleCall: () => unknown };
  const state = idleCall();
  const answers: ((accepted: boolean) => void)[] = [];
  await shown(Answer, () => ({
    call: { subscribe: () => () => undefined, current: () => state },
    coach: { working: false, problem: null },
    onSay: () => new Promise((done) => answers.push(done)),
  }));
  write("A shop for bikes");
  enter();
  enter();
  assert.equal(answers.length, 1);
  answers[0]?.(false);
  await waitFor(() => {
    assert.equal(send().disabled, false);
  });
  assert.equal(box().value, "A shop for bikes");
  enter();
  answers[1]?.(true);
  await waitFor(() => {
    assert.equal(box().value, "");
  });
});

test("own words under a question stay until accepted", async () => {
  const OwnWords = await load(
    "/src/extensions/signals/own-words.tsx",
    "OwnWords",
  );
  const answers: ((accepted: boolean) => void)[] = [];
  await shown(OwnWords, () => ({
    label: "Your answer",
    onSend: () => new Promise((done) => answers.push(done)),
  }));
  write("Only on phones");
  fireEvent.click(send());
  fireEvent.click(send());
  assert.equal(answers.length, 1);
  answers[0]?.(false);
  await waitFor(() => {
    assert.equal(send().disabled, false);
  });
  assert.equal(box().value, "Only on phones");
  fireEvent.click(send());
  answers[1]?.(true);
  await waitFor(() => {
    assert.equal(box().value, "");
  });
});
