import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement, type FunctionComponent } from "react";
import { toast } from "sonner";

import { withoutSent } from "../src/lib/one-at-a-time.ts";

import {
  box,
  fireEvent,
  load,
  screen,
  send,
  server,
  shown,
  vite,
  waitFor,
  write,
} from "./mounted.ts";

// A box empties only once what it sent was accepted. Sprocket's windows and
// their boxes are in kept-when-closed.test.ts.

test("what was added after the sent words stays, an edit keeps it all", () => {
  assert.equal(withoutSent("a question", "a question"), "");
  assert.equal(withoutSent("a question and more", "a question"), "and more");
  assert.equal(withoutSent("another one", "a question"), "another one");
  assert.equal(withoutSent("typed meanwhile", ""), "typed meanwhile");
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
  const { Input, useDraft } = (await vite.ssrLoadModule(
    "/src/features/support/sprocket-input.tsx",
  )) as {
    Input: FunctionComponent<Record<string, unknown>>;
    useDraft: () => unknown;
  };
  function Boxed() {
    const draft = useDraft();
    return createElement(Input, {
      page: "home",
      thread: { step: "ask" },
      draft,
    });
  }
  await shown(Boxed, () => ({}));
  assert.match(screen.getByRole("alert").textContent, /Not let in/);
  tap();
  at.accept();
  await waitFor(() => {
    assert.equal(screen.queryByRole("alert"), null);
  });
  assert.equal(toast.getHistory().length, 1);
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
