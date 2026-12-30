import assert from "node:assert/strict";
import { mock, test } from "node:test";

import { createElement } from "react";
import { MemoryRouter } from "react-router";

import {
  act,
  box,
  enter,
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

// Sprocket's windows: what is typed and attached is still there when a window
// is closed and opened again, also after a refused send; an accepted one
// empties the box, and pressing twice sends once.

// An exploration just started, as the server serves it.
const EXPLORATION = {
  exploration: {
    id: "X-1",
    title: "The basket is empty",
    status: "exploring",
    personas: [],
    signals: [],
    heard: [],
    idea: "Keep the basket.",
    created: "2026-11-10T09:00:00.000Z",
    work: null,
  },
  personas: [],
  heard: [],
  board: { things: [], links: [] },
  runs: [],
  canRun: false,
  canStartOver: false,
  situations: {
    kind: "own",
    reads: false,
    names: [],
    current: "",
    switches: 0,
  },
  tests: {},
  talk: {
    messages: [],
    writing: null,
    doing: null,
    problem: null,
    after: [],
    step: 0,
    pointed: null,
  },
  handingOff: false,
  unmade: [],
  card: null,
  plan: "",
  spec: null,
  expert: { looking: null },
  rules: [],
  canTest: false,
  look: {},
};

const press = (key: string, metaKey = false) => {
  fireEvent.keyDown(window, { key, metaKey });
};
const click = (name: string | RegExp) => {
  fireEvent.click(screen.getByRole("button", { name }));
};
const outside = () => {
  const behind = document.querySelector("div[aria-hidden].fixed.inset-0");
  assert.ok(behind);
  fireEvent.click(behind);
};
const attach = async () => {
  const file = new File(["x"], "shot.png", { type: "image/png" });
  fireEvent.paste(box(), { clipboardData: { files: [file] } });
  await screen.findByRole("img", { name: "Picture 1" });
};
const picture = () => screen.queryByRole("img", { name: "Picture 1" });

// One window's box, through closing it every way, a refused send and an
// accepted one.
async function keepsWhatIsInTheBox({
  at,
  closes,
  open,
  pictures,
}: {
  at: ReturnType<typeof server>;
  closes: (() => void)[];
  open: () => void;
  pictures: boolean;
}) {
  const words = "How do I add a card?";
  const kept = (reason: boolean) => {
    assert.equal(box().value, words);
    assert.equal(
      box().selectionStart,
      words.length,
      "the cursor is after them",
    );
    if (pictures) assert.ok(picture());
    assert.equal(screen.queryByText(/Not let in/) !== null, reason);
  };
  const reopen = (close: () => void) => {
    close();
    assert.equal(screen.queryByRole("textbox"), null);
    // Closed, the page still knows something is unsent.
    assert.ok(document.querySelector("[data-unsent]"));
    open();
  };
  write(words);
  if (pictures) await attach();
  for (const close of closes) {
    reopen(close);
    kept(false);
  }

  const before = at.sent.length;
  enter();
  // Closed while on its way: opened again, it is still not sent twice.
  reopen(closes[0] ?? outside);
  enter();
  assert.equal(at.sent.length, before + 1);
  at.refuse();
  await screen.findByText(/Not let in/);
  kept(true);
  reopen(closes[0] ?? outside);
  kept(true);

  enter();
  at.accept();
  await waitFor(() => {
    assert.equal(box().value, "");
  });
  assert.equal(picture(), null);
  closes[0]?.();
  open();
  assert.equal(box().value, "");
  assert.equal(picture(), null);
}

const allWays = (cross: string) => [
  () => {
    click(cross);
  },
  () => {
    press("Escape");
  },
  () => {
    press("j", true);
  },
  outside,
];

test("Sprocket's window keeps what is in the box", async () => {
  const at = server();
  const SprocketWindow = await load(
    "/src/features/support/sprocket-window.tsx",
    "SprocketWindow",
  );
  await shown(SprocketWindow, () => ({ page: "factory" }));
  const open = () => {
    click(/Ask anything/);
  };
  open();
  await keepsWhatIsInTheBox({
    at,
    open,
    closes: allWays("Close"),
    pictures: true,
  });
});

test("a double press on Start over leaves Sprocket's window open", async () => {
  server();
  const SprocketWindow = await load(
    "/src/features/support/sprocket-window.tsx",
    "SprocketWindow",
  );
  await shown(SprocketWindow, () => ({ page: "factory" }));
  click(/Ask anything/);
  mock.timers.enable({ apis: ["Date"], now: Date.now() });
  try {
    const startOver = screen.getByRole("button", { name: "Start over" });
    fireEvent.pointerDown(startOver);
    fireEvent.click(startOver);
    // The second press lands on the page, where the button was.
    mock.timers.tick(200);
    outside();
    assert.ok(screen.getByRole("button", { name: "Close" }), "still open");
    assert.equal(screen.queryByRole("button", { name: "Start over" }), null);
    // A moment later, a press on the page closes it as before.
    mock.timers.tick(400);
    outside();
    assert.equal(screen.queryByRole("button", { name: "Close" }), null);
  } finally {
    mock.timers.reset();
  }
});

test("Doodle's box in Sprocket's window keeps what is in it", async () => {
  const at = server({ "/api/kobble/exploration?id=X-1": EXPLORATION });
  const [SprocketWindow, Dock] = await Promise.all([
    load("/src/features/support/sprocket-window.tsx", "SprocketWindow"),
    load("/src/extensions/explorations/dock.tsx", "ExplorationDock"),
  ]);
  const { joinExploration } = (await vite.ssrLoadModule(
    "/src/lib/join-exploration.ts",
  )) as { joinExploration: (id: string) => void };
  await shown(MemoryRouter as typeof SprocketWindow, () => ({
    children: createElement(SprocketWindow, { page: "factory", Dock }),
  }));
  act(() => {
    joinExploration("X-1");
  });
  await screen.findByRole("textbox");
  await keepsWhatIsInTheBox({
    at,
    open: () => {
      click(/The basket/);
    },
    closes: allWays("Keep it in the bar"),
    pictures: true,
  });
});

const idle = async () => {
  const { idleCall } = (await vite.ssrLoadModule(
    "/src/lib/voice/call-state.ts",
  )) as { idleCall: () => unknown };
  const state = idleCall();
  return { subscribe: () => () => undefined, current: () => state };
};
const COACH = { working: false, problem: null, messages: [], draft: {} };

test("the setup coach's window keeps what is in the box", async () => {
  const at = server();
  const CoachSprocket = await load(
    "/src/features/setup/coach/coach-sprocket.tsx",
    "CoachSprocket",
  );
  const call = await idle();
  await shown(CoachSprocket, () => ({ call, coach: COACH }));
  const open = () => {
    click(/Sprocket (?!and)|Ask Sprocket/);
  };
  open();
  await keepsWhatIsInTheBox({
    at,
    open,
    closes: allWays("Close").slice(0, 3),
    pictures: false,
  });
});

test("the setup coach's first box keeps a refused answer", async () => {
  const at = server();
  const CoachStart = await load(
    "/src/features/setup/coach/coach-chat.tsx",
    "CoachStart",
  );
  const call = await idle();
  await shown(CoachStart, () => ({ call, coach: COACH }));
  write("A shop for bikes");
  enter();
  enter();
  assert.equal(at.sent.length, 1);
  at.refuse();
  await screen.findByText(/Not let in/);
  assert.equal(box().value, "A shop for bikes");
  await waitFor(() => {
    assert.equal(send().disabled, false);
  });
  enter();
  at.accept();
  await waitFor(() => {
    assert.equal(box().value, "");
  });
});

test("on a narrow screen, sending the plan goes back to the chat", async () => {
  const at = server({ "/api/kobble/exploration?id=X-1": EXPLORATION });
  // Narrower than lg, where the plan hides the chat.
  Object.assign(window, { matchMedia: () => ({ matches: false }) });
  const [SprocketWindow, Dock] = await Promise.all([
    load("/src/features/support/sprocket-window.tsx", "SprocketWindow"),
    load("/src/extensions/explorations/dock.tsx", "ExplorationDock"),
  ]);
  const { joinExploration } = (await vite.ssrLoadModule(
    "/src/lib/join-exploration.ts",
  )) as { joinExploration: (id: string) => void };
  await shown(MemoryRouter as typeof SprocketWindow, () => ({
    children: createElement(SprocketWindow, { page: "factory", Dock }),
  }));
  act(() => {
    joinExploration("X-1");
  });
  await screen.findByRole("textbox");
  const send = () => screen.queryByRole("button", { name: /to be built/ });
  click(/The basket/);
  assert.ok(send(), "the plan is up");
  click(/to be built/);
  assert.equal(send(), null, "back to the chat at once");
  at.refuse();
  await screen.findByText(/Not let in/);
});
