import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { GIT } from "@software-factory/knowledge-base";

import type { Cards } from "../src/cards/cards.ts";

import { handOff } from "../src/extensions/explorations/actions.ts";
import type { ExplorationsView } from "../src/extensions/explorations/views.ts";
import { inGit } from "./git-project.ts";
import { explorationsFactory } from "./explorations-factory.ts";
import { plugsOf } from "./plugs.ts";

// Explorations: the list, one exploration's canvas and the conversation
// with the kobold (which changes the board with its tool), and the buttons
// on it: Start, New, Drop, Agree, Make, Open, Test, Hand off.

const PIXEL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

test("the list: being explored with the board in small and the kobold's line, done", async () => {
  const factory = await explorationsFactory();
  try {
    const view = await factory.read<ExplorationsView>(
      "/api/kobble/explorations",
    );
    const [x1, x2] = view.exploring;
    assert.deepEqual(
      x1?.things.map((t) => [t.id, t.agreed]),
      [
        ["idea", false],
        ["choice-1", false],
        ["diagram-1", false],
        ["prototype-a", false],
        ["prototype-b", true],
        ["note-1", false],
      ],
    );
    assert.ok(x1);
    // Nothing is asked in X-1: only its title.
    assert.equal(x1.line, null);
    assert.equal(
      x2?.line,
      "Does his accountant need one invoice, or is one payment enough?",
    );
    assert.deepEqual(
      view.exploring
        .filter((row) => row.id === "X-3")
        .map((row) => [row.id, row.personas.map((p) => p.name)]),
      [["X-3", ["Noah"]]],
    );
    const page = await factory.page("X-1");
    assert.equal(page.board.things[0]?.kind, "idea");
    assert.deepEqual(page.tests.B, {
      id: "T-0003",
      status: "done",
      steps: 3,
      asExpected: 3,
      persona: "mia",
    });
    assert.equal(page.talk.messages.length, 3);
    assert.equal(page.talk.pointed, null);
  } finally {
    await factory.close();
  }
});

test("people agree, choose, add pictures and remove their own", async () => {
  const factory = await explorationsFactory();
  try {
    const agree = (id: string, agreed: boolean) =>
      factory.press("/board", { id: "X-1", do: { act: "agree", id, agreed } });
    await agree("prototype-a", true);
    const agreedNow = (await factory.page("X-1")).board.things
      .filter((t) => t.kind === "prototype")
      .map((t) => [t.id, t.agreed]);
    assert.deepEqual(agreedNow, [
      ["prototype-a", true],
      ["prototype-b", false],
    ]);
    assert.equal(
      (await factory.press("/board", { id: "X-1", do: { act: "fly" } })).body
        .error,
      "That is not something the board does.",
    );
    assert.equal(
      (
        await factory.press("/board", {
          id: "X-1",
          do: { act: "remove", id: "note-1" },
        })
      ).body.error,
      "Only what a person put on the board can be removed here.",
    );
    const added = await factory.press("/picture", {
      id: "X-1",
      title: "Basket screen",
      data: PIXEL,
    });
    const picture = added.body.thing as { id: string; image: string };
    assert.equal(picture.id, "picture-1");
    const served = await fetch(
      `${factory.base}/api/kobble/explorations/picture?id=X-1&name=${picture.image}`,
    );
    assert.equal(served.headers.get("content-type"), "image/png");
    assert.equal(
      (
        await fetch(
          `${factory.base}/api/kobble/explorations/picture?id=X-1&name=nope.png`,
        )
      ).status,
      409,
    );
    assert.equal(
      (
        await factory.press("/picture", {
          id: "X-1",
          data: "data:text/plain;base64,aGk=",
        })
      ).body.error,
      "Only pictures can go on the board.",
    );
    await factory.press("/board", {
      id: "X-1",
      do: { act: "change", id: "picture-1", title: "Basket" },
    });
    await factory.press("/board", {
      id: "X-1",
      do: { act: "remove", id: "picture-1" },
    });
    assert.ok(
      !factory.store.board("X-1").things.some((t) => t.id === "picture-1"),
    );
    const made = await factory.press("", {
      title: "Gift notes",
      idea: "People want a note.",
      persona: "mia",
    });
    assert.equal((made.body.exploration as { id: string }).id, "X-7");
    assert.equal(
      (await factory.press("", { title: " " })).body.error,
      "Say what to explore.",
    );
    assert.equal(
      (await factory.press("", { title: "x", persona: "zoe" })).body.error,
      "There is no persona “zoe”.",
    );
    await factory.press("/drop", { id: "X-2" });
    assert.equal(
      (await factory.press("/drop", { id: "X-2" })).body.error,
      "X-2 is dropped already.",
    );
    const view = await factory.read<ExplorationsView>(
      "/api/kobble/explorations",
    );
    assert.deepEqual(
      view.done.map((row) => row.id),
      ["X-2", "X-4", "X-5"],
    );
    await agree("prototype-a", false);
    assert.equal(
      (await factory.press("/hand-off", { id: "X-1" })).body.error,
      "Several prototypes are on the board (A, B): the team says once which one to build, or none (from the plan); they mark that one on the board, or Doodle takes the others off.",
    );
    await agree("prototype-b", true);
    // The Expert cannot read here: it says so, and the next press sends.
    await factory.press("/hand-off", { id: "X-1" });
    assert.match(
      String((await factory.press("/hand-off", { id: "X-1" })).body.error),
      /No board is connected yet/,
    );
    assert.equal(
      (await fetch(`${factory.base}/api/kobble/exploration?id=X-9`)).status,
      404,
    );
  } finally {
    await factory.close();
  }
});

const START_C: NonNullable<Parameters<typeof explorationsFactory>[0]>[number] =
  {
    calls: [["run_app", { action: "start", title: "Option C" }]],
    reply: "Building it.",
  };

// Doodle's turn has started the prototype and its check is over.
async function builtByDoodle(
  factory: Awaited<ReturnType<typeof explorationsFactory>>,
) {
  await factory.press("/say", { id: "X-1", text: "Show me option C" });
  await factory.settled("X-1");
  let run = (await factory.page("X-1")).runs.find((r) => r.version === "A2");
  while (run?.making) {
    await new Promise((resolve) => setTimeout(resolve, 20));
    run = (await factory.page("X-1")).runs.find((r) => r.version === "A2");
  }
  return run;
}

test("Doodle builds the option on its branch; Open and Test need the project's start command", async () => {
  const factory = await explorationsFactory(
    [START_C, { calls: [], reply: "Could not start: nothing to start." }],
    null,
  );
  try {
    const origin = inGit(factory.project);
    const run = await builtByDoodle(factory);
    const made = factory.store
      .board("X-1")
      .things.find((t) => t.id === "card-a2");
    assert.ok(made?.kind === "card");
    assert.equal(made.branch, "proto/X-1-a2");
    assert.equal(run?.state, "stopped");
    // Committed and pushed once Doodle's turn was over, so a teammate can
    // open it.
    assert.equal(run.problem, null);
    assert.match(
      execFileSync(GIT, ["-C", origin, "branch", "--list", "proto/X-1-a2"], {
        encoding: "utf8",
      }),
      /proto\/X-1-a2/,
    );
    // Doodle's turn came first, with the rights to build in the copy.
    const [turn] = factory.seen;
    assert.ok(turn);
    assert.ok(turn.editFolder?.endsWith("project-prototypes/X-1"));
    assert.ok(
      existsSync(
        join(factory.project, "..", "project-prototypes", "X-1", "a2"),
      ),
    );
    const opened = await factory.press("/open", { id: "X-1", key: "A2" });
    assert.equal(opened.body.error, undefined);
    const tested = await factory.press("/test", {
      id: "X-1",
      key: "A2",
      task: "Remind me tonight",
    });
    const id = (tested.body.test as { id: string }).id;
    let page = await factory.page("X-1");
    while (page.tests.A2?.status !== "failed") page = await factory.page("X-1");
    const kept = factory.store.get("tests", id);
    assert.ok(kept);
    assert.equal(kept.on, "proto/X-1-a2");
    assert.match(kept.problem ?? "", /cannot run yet/);
    assert.equal(
      (await factory.press("/test", { id: "X-3", key: "A", task: "x" })).body
        .error,
      "X-3 has no prototype A.",
    );
  } finally {
    await factory.close();
  }
});

test("a prototype that cannot be pushed stays on this computer, and the board says so", async () => {
  const factory = await explorationsFactory(
    [START_C, { calls: [], reply: "Could not start: nothing to start." }],
    null,
  );
  try {
    const origin = inGit(factory.project);
    const hook = join(origin, "hooks", "pre-receive");
    writeFileSync(hook, "#!/bin/sh\necho 'not today' >&2\nexit 1\n");
    chmodSync(hook, 0o755);
    const run = await builtByDoodle(factory);
    assert.equal(run?.state, "stopped");
    assert.match(
      run.problem ?? "",
      /^Only on this computer: it could not be shared with the team \(.*not today/s,
    );
  } finally {
    await factory.close();
  }
});

test("hand off writes handoff.md and the issue, with what was learned", async () => {
  const factory = await explorationsFactory();
  try {
    const made: { title: string; body: string }[] = [];
    const cards = {
      create: (title: string, body: string) => {
        made.push({ title, body });
        return Promise.resolve({ number: 51, url: "https://example.com/51" });
      },
      move: () => Promise.resolve(),
    } as unknown as Cards;
    // The agreed prototype's persona tests come from Personas' plug.
    const answer = await handOff(factory.store, "X-1", () => cards, undefined, {
      testing: plugsOf(factory.store).tests,
    });
    assert.deepEqual(answer, {
      issue: 51,
      url: "https://example.com/51",
      estimate: null,
    });
    const [issue] = made;
    assert.ok(issue);
    assert.match(
      issue.body,
      /\*\*The question:\*\* How does the basket wait until they pay\?/,
    );
    assert.match(issue.body, /on the branch `proto\/X-1-b`/);
    assert.match(issue.body, /Persona test T-0003: 3 of 3 steps as expected/);
    assert.match(issue.body, /Mia often pays on the laptop/);
    const x1 = factory.store.get("explorations", "X-1");
    assert.ok(x1);
    assert.equal(x1.status, "handed-off");
    assert.equal(x1.work, 51);
    assert.match(
      readFileSync(
        join(factory.store.root, "explorations", "X-1", "handoff.md"),
        "utf8",
      ),
      /Handed off as #51\./,
    );
  } finally {
    await factory.close();
  }
});
