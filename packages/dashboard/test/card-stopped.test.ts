import assert from "node:assert/strict";
import { test } from "node:test";

import {
  board,
  buttons,
  card,
  cleanup,
  load,
  mount,
  openCard,
  part,
  press,
  says,
  screen,
  sentTo,
  waitFor,
} from "./turn-stage.ts";

// A card on which nothing happens until the owner acts stands in the Your turn
// bar, with no button of its own: its window has them. A clash that Merge
// settles is no such card, nor is one being merged. A paused card has its two
// buttons on the board.

test("a clash alone is no state of its own: one line on the card, and Merge", async () => {
  const sent = await board({ conflict: true });
  assert.equal(says(/Clashes with main/), 1);
  assert.equal(says(/^Clash$/), 0);
  assert.equal(says(/^Your turn$/), 0);
  assert.deepEqual(buttons(), []);
  press("Merge");
  await sentTo(sent, /factory\/merge$/);
});

test("a stopped merge is your turn: no button on the card, all in its window", async () => {
  const sent = await board({ conflict: true }, { stopped: true });
  assert.equal(says(/^Your turn$/), 2);
  assert.equal(says(/Clashes with main/), 0);
  assert.deepEqual(buttons(), []);
  openCard();
  assert.equal(says(/Main has changed since, and Merge settles that too\./), 1);
  assert.deepEqual(buttons(), [
    "Details",
    "Close card",
    "Send back",
    "Merge again",
  ]);
  press("Merge again");
  await sentTo(sent, /factory\/merge$/);
  assert.deepEqual(sent[0]?.[1], { number: 7, anyway: true });
  await waitFor(() => {
    assert.equal(says(/^Your turn$/), 0);
  });
});

test("while the merge runs it is nobody's turn", async () => {
  await board({
    conflict: true,
    verdict: { word: "needs you", say: "Look at the price" },
    merging: { phase: "tests", resolve: false },
  });
  assert.equal(says(/^Your turn$/), 0);
  assert.equal(says(/Clashes with main/), 0);
  assert.ok(!buttons().includes("Merge"));
});

test("where Kobble doesn't merge, a clash is Resolve's", async () => {
  await board({ conflict: true }, { merges: false });
  assert.ok(screen.getByRole("button", { name: "Resolve" }));
  cleanup();
  await board({ conflict: true }, { merges: false, stopped: true });
  openCard();
  assert.ok(buttons().includes("Resolve again"));
  assert.ok(!buttons().includes("Merge again"));
});

test("an open line shows its bold, and a link in it is words", async () => {
  await board({});
  assert.equal(document.querySelector("li strong")?.textContent, "Try it");
  assert.equal(document.querySelectorAll("li a").length, 0);
  assert.doesNotMatch(document.body.innerHTML, /\*\*/);
});

for (const conflict of [true, false])
  test(`a card with an open question has no Merge${conflict ? ", clash or not" : ""}: its window asks`, async () => {
    await board({ conflict }, { asking: true });
    assert.equal(says(/Clashes with main/), 0);
    assert.deepEqual(buttons(), []);
    openCard();
    assert.deepEqual(buttons(), [
      "Details",
      "Ask Sprocket",
      "Close card",
      "Send answer",
    ]);
    assert.ok(!buttons().includes("Merge"));
  });

for (const [state, path] of [
  ["held", "resume"],
  ["paused", "carry-on"],
] as const)
  test(`a ${state} card on the board has Resume and Back to To do`, async () => {
    const sign = {
      state,
      step: "Build",
      session: null,
      since: null,
      last: null,
      until: "2026-01-02T17:45:00Z",
      reason: state === "paused" ? "download" : null,
      here: true,
      computer: null,
      account: null,
    };
    const sent = await board({ sign });
    assert.equal(says(/^Paused$/), 1);
    assert.equal(
      says(
        state === "held"
          ? /Stopped at Build\. Waits until you resume it\./
          : /A download didn't come through\. Goes on by itself at about/,
      ),
      1,
    );
    press("Resume");
    await sentTo(sent, new RegExp(`work/${path}$`));
    assert.ok(screen.getByRole("button", { name: "Resume" }));
    press("Back to To do");
    await waitFor(() => {
      assert.match(String(sent[1]?.[0]), /work\/back-to-todo$/);
    });
  });

test("a card paused on another computer says why, without the buttons", async () => {
  await board({
    sign: {
      state: "paused",
      step: null,
      session: null,
      since: null,
      last: null,
      until: null,
      reason: "download",
      here: false,
      computer: "studio",
      account: null,
    },
  });
  assert.equal(says(/A download didn't come through\./), 1);
  assert.deepEqual(
    buttons().filter((one) => one !== "Merge"),
    [],
  );
});

// The opened card in Review, its question asked and, if given, answered.
async function opened(...after: object[]) {
  globalThis.fetch = () => Promise.resolve(Response.json({}));
  const { CardTab } = await load("extensions/factory/panel-card.tsx");
  const said = (by: string, note: string | null) => ({
    by,
    author: "Ada",
    note,
    text: "2 days or 6 days?",
    at: "2026-01-02T10:00:00Z",
  });
  const panel = {
    number: 7,
    title: "Opening hours",
    url: "",
    column: "review",
    building: false,
    type: null,
    marks: [],
    line: null,
    about: "",
    plan: null,
    status: "",
    cutOff: null,
    pause: null,
    page: null,
    proven: null,
    verdict: null,
    said: [said("factory", "blocked"), ...after],
    openLines: null,
    pullRequest: { url: "", state: "OPEN", draft: false, canMerge: true },
  };
  await mount(
    part(CardTab, {
      panel,
      card: card({}),
      place: "review",
      waiting: null,
      halted: null,
      working: false,
      onSent: () => undefined,
    }),
  );
}

test("the opened card shows the question and no Merge, until it is answered", async () => {
  await opened();
  assert.equal(says(/2 days or 6 days\?/), 1);
  assert.ok(!buttons().includes("Merge"));
  assert.ok(buttons().includes("Ask for a change"));
  cleanup();
  await opened({
    by: "person",
    author: "Ada",
    note: null,
    text: "2 days",
    at: "2026-01-02T11:00:00Z",
  });
  assert.ok(buttons().includes("Merge"));
});
