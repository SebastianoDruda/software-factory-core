import { act, load, screen, server, shown, vite, waitFor } from "./mounted.ts";

import assert from "node:assert/strict";
import { test } from "node:test";

import { onlineManager } from "@tanstack/react-query";
import { createElement, type FunctionComponent, useState } from "react";
import { MemoryRouter } from "react-router";
import { z } from "zod";

// An opened card follows what the board says of it: when its sign changes it
// is read again, so Pause gives way to Resume without reloading the page. And
// the page's reads arrive with the browser offline: its server is here.

const panel = {
  number: 7,
  title: "Opening hours",
  url: "",
  column: "doing",
  building: true,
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
  said: [] as object[],
  openLines: null,
  pullRequest: null,
};

const knownAs = (state: string, working: boolean) => ({
  card: {
    number: 7,
    title: "Opening hours",
    type: null,
    marks: [],
    sign: {
      state,
      step: null,
      session: { n: 1, of: 5 },
      until: null,
      reason: null,
      here: true,
      computer: null,
      account: null,
      since: null,
      last: null,
    },
    conflict: false,
    merging: null,
    resolving: false,
    pullRequestState: null,
    proven: null,
    verdict: null,
    waitsFor: [],
    answered: null,
    builtBy: null,
  },
  place: "building",
  trace: [],
  waiting: null,
  halted: null,
  working,
});

// The tabs ask for a frame as they open.
Object.assign(globalThis, {
  requestAnimationFrame: (run: () => void) => setTimeout(run, 0),
  cancelAnimationFrame: clearTimeout,
});

const button = (name: string) => screen.queryByRole("button", { name });

for (const working of [false, true])
  test(`Pause gives way to Resume by itself, from the ${working ? "Live" : "Card"} tab`, async () => {
    const answer = { ...panel };
    server({ "/api/kobble/factory/card": answer });
    let reads = 0;
    const answered = globalThis.fetch;
    globalThis.fetch = (input, init) => {
      if ((input as string).includes("factory/card?")) reads++;
      return answered(input, init);
    };
    const CardPanel = await load(
      "/src/extensions/factory/card-panel.tsx",
      "CardPanel",
    );
    let tell!: (known: object) => void;
    const Board: FunctionComponent = () => {
      const [known, setKnown] = useState<object>(knownAs("building", working));
      tell = setKnown;
      return createElement(MemoryRouter, {
        children: createElement(CardPanel, {
          number: 7,
          site: null,
          known,
          buildNext: null,
          onClose: () => undefined,
          onDelete: () => undefined,
        }),
      });
    };
    const { queryClient } = (await vite.ssrLoadModule("/src/api/query.ts")) as {
      queryClient: { clear: () => void };
    };
    queryClient.clear();
    await shown(Board, () => ({}));
    await waitFor(() => {
      assert.ok(button("Pause"));
    });

    // A new board reading that changes nothing about the card.
    await act(async () => {
      tell(knownAs("building", working));
    });
    assert.equal(reads, 1);

    // Bolt stopped: the board says Held, the server has the pause note.
    answer.said = [
      {
        by: "factory",
        author: "Ada",
        note: "held",
        text: "Paused.",
        at: "2026-01-02T10:00:00Z",
      },
    ];
    await act(async () => {
      tell(knownAs("held", false));
    });
    await waitFor(() => {
      assert.ok(button("Resume"));
    });
    assert.ok(button("Back to To do"));
    assert.equal(button("Pause"), null);
    assert.ok(screen.getByText("Paused: resume it, or put it back in To do"));
    assert.equal(reads, 2);
  });

test("a read from Kobble's server arrives with the browser offline", async () => {
  server({ "/api/thing": { here: true } });
  const { queryClient, readOf } = (await vite.ssrLoadModule(
    "/src/api/query.ts",
  )) as typeof import("../src/api/query.ts");
  onlineManager.setOnline(false);
  try {
    const read = queryClient.query(
      readOf("/api/thing", z.object({ here: z.boolean() })),
    );
    const waited = new Promise((done) => setTimeout(done, 2_000, "waits"));
    assert.deepEqual(await Promise.race([read, waited]), { here: true });
  } finally {
    onlineManager.setOnline(true);
    queryClient.clear();
  }
});
