import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement } from "react";
import { MemoryRouter } from "react-router";

import type { ExplorationRow } from "../src/api/schemas/explorations.ts";
import {
  act,
  fireEvent,
  load,
  screen,
  server,
  shown,
  vite,
} from "./mounted.ts";

// Several explorations in the planning window: a tab each; hidden, a bar says
// how far each is, and one press goes back to it.

const row = (id: string, patch: Partial<ExplorationRow>) => ({
  id,
  title: `Idea ${id}`,
  status: "exploring",
  idea: "",
  work: null,
  personas: [],
  signals: 0,
  things: [],
  links: [],
  line: null,
  busy: null,
  making: null,
  planned: false,
  ...patch,
});

test("each has a tab, and hidden they stay in the bar", async () => {
  server({
    "/api/kobble/explorations": {
      exploring: [
        row("X-1", { busy: "thinking" }),
        row("X-2", { line: "Which one?" }),
      ],
      done: [],
    },
  });
  const Popup = await load(
    "/src/extensions/explorations/planning-popup.tsx",
    "PlanningPopup",
  );
  const { joinExploration } = (await vite.ssrLoadModule(
    "/src/lib/join-exploration.ts",
  )) as { joinExploration: (id: string) => void };
  await shown(MemoryRouter as typeof Popup, () => ({
    children: createElement(Popup, { hidden: false }),
  }));
  assert.equal(screen.queryByRole("dialog"), null);
  act(() => {
    joinExploration("X-1");
    joinExploration("X-2");
  });
  await screen.findByRole("tab", { name: /Idea X-1 *Doodle is drawing/ });
  const second = screen.getByRole("tab", { name: /Idea X-2 *Asks you/ });
  assert.equal(second.getAttribute("aria-selected"), "true");

  fireEvent.keyDown(window, { key: "Escape" });
  assert.equal(screen.queryByRole("dialog"), null);
  fireEvent.click(screen.getByRole("button", { name: /Idea X-1/ }));
  assert.equal(
    screen.getByRole("tab", { name: /X-1/ }).getAttribute("aria-selected"),
    "true",
  );
});
