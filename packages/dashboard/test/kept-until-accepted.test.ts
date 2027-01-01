import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement, type FunctionComponent } from "react";
import { MemoryRouter } from "react-router";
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

test("an idea sent again is the same one only with the same words and pictures", async () => {
  const at = server();
  const IdeaBox = await load(
    "/src/extensions/explorations/idea-box.tsx",
    "IdeaBox",
  );
  await shown(
    () =>
      createElement(MemoryRouter, {
        children: createElement(IdeaBox),
      }),
    () => ({}),
  );
  const shownPictures = () =>
    screen.queryAllByRole<HTMLImageElement>("img", { name: /^Picture/ });
  const add = async (name: string) => {
    const before = shownPictures().length;
    const chooser = document.querySelector("input[type=file]");
    assert.ok(chooser);
    fireEvent.change(chooser, {
      target: { files: [new File([name], name, { type: "image/png" })] },
    });
    await waitFor(() => {
      assert.equal(shownPictures().length, before + 1);
    });
  };
  const takeOff = () => {
    const last = screen
      .getAllByRole("button", { name: "Take the picture off" })
      .at(-1);
    assert.ok(last);
    fireEvent.click(last);
  };
  // Sends what is in the box, and the connection fails.
  const sentNow = async () => {
    const before = at.sent.length;
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    assert.equal(at.sent.length, before + 1);
    at.refuse();
    await screen.findByRole("alert");
    return at.sent.at(-1) as { once: string; pictures: string[] };
  };

  write("Print the orders");
  await add("one.png");
  const first = await sentNow();
  const again = await sentNow();
  assert.equal(again.once, first.once);
  assert.deepEqual(again.pictures, first.pictures);

  await add("two.png");
  const added = await sentNow();
  assert.notEqual(added.once, again.once);
  assert.equal(added.pictures.length, 2);

  takeOff();
  await add("three.png");
  const swapped = await sentNow();
  assert.notEqual(swapped.once, added.once);
  assert.equal(swapped.pictures.length, 2);
  assert.notEqual(swapped.pictures[1], added.pictures[1]);

  takeOff();
  const removed = await sentNow();
  assert.notEqual(removed.once, swapped.once);
  assert.deepEqual(removed.pictures, first.pictures);

  write("Print the orders of a day");
  const reworded = await sentNow();
  assert.notEqual(reworded.once, removed.once);
  assert.deepEqual(reworded.pictures, removed.pictures);
});
