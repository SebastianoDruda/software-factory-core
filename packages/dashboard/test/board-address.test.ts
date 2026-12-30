import assert from "node:assert/strict";
import { test } from "node:test";

import {
  available,
  project,
  settled,
  setUp,
} from "../../server/test/builder-stage.ts";
import { cardFour } from "../../server/test/card-four.ts";
import { inReview } from "../../server/test/merge-job-stage.ts";
import { mainMoves } from "../../server/test/merge-stage.ts";
import { cardCopyName } from "../../server/src/extensions/factory/builder/card-folders.ts";
import { copyMaker } from "../../server/src/extensions/factory/builder/work-for.ts";
import { OverLimit } from "../../server/src/refused.ts";
import { askMark } from "../../server/src/extensions/factory/builder/protocol.ts";
import { workViewSchema } from "../src/api/schemas/work.ts";
import { boardAddress } from "../src/extensions/factory/board-address.ts";

// As the page gets it: through the stream, read by its schema.
const sentBy = (work: { view(): unknown }) =>
  workViewSchema.parse(JSON.parse(JSON.stringify(work.view())) as unknown);

// The Factory page reads the board again when its address changes. A merge
// tells the page as it goes, without a new board reading, so what the page
// gets from the stream must change the address at every step.

test("each step of a merge, also of a waiting one, gives the board a new address", async () => {
  const seen: { address: string; says: string }[] = [];
  let work: Awaited<ReturnType<typeof inReview>>["work"] | null = null;
  const told = () => {
    if (!work) return;
    // As the page gets it: through the stream, read by its schema.
    const sent = workViewSchema.parse(
      JSON.parse(JSON.stringify(work.view())) as unknown,
    );
    const says = work
      .view()
      .cards.flatMap((card) =>
        card.merging ? [`#${String(card.number)} ${card.merging.phase}`] : [],
      )
      .join(", ");
    const address = boardAddress(sent);
    if (seen.at(-1)?.says !== says) seen.push({ address, says });
  };
  const stage = await inReview({
    cards: [2, 3],
    places: 2,
    told: { onChange: told },
  });
  work = stage.work;
  await mainMoves(stage.folder, "app/HELLO-2.md", "Hi");
  stage.work.merges.add(2, true);
  stage.work.merges.add(3, true);
  await settled(stage.work);

  const said = seen.map((one) => one.says);
  for (const step of ["#2 main", "#2 settling", "#2 tests", "#2 merging"])
    assert.ok(
      said.some((says) => says.includes(step)),
      `${step} in ${said.join(" | ")}`,
    );
  assert.ok(said.some((says) => says.includes("#3 waiting")));
  seen.slice(1).forEach((one, at) => {
    assert.notEqual(
      one.address,
      seen[at]?.address,
      `"${seen[at]?.says ?? ""}" to "${one.says}"`,
    );
  });
});

for (const bolt of ["off", "on"] as const) {
  test(`a merge's question reaches the page, with Bolt ${bolt}`, async () => {
    const pages: { address: string; asks: boolean }[] = [];
    let work: Awaited<ReturnType<typeof inReview>>["work"] | null = null;
    const stage = await inReview({
      cannotSettle: askMark({
        about: "",
        where: "",
        question: "Which greeting stays?",
        answers: [
          { key: "A", answer: "Hi", means: "Main's stays." },
          { key: "B", answer: "Hello", means: "The card's stays." },
        ],
        suggested: "A",
      }),
      told: {
        onChange: () => {
          if (!work) return;
          const sent = workViewSchema.parse(
            JSON.parse(JSON.stringify(work.view())) as unknown,
          );
          pages.push({
            address: boardAddress(sent),
            asks: (sent.asking ?? []).some((one) => one.number === 2),
          });
        },
      },
    });
    work = stage.work;
    if (bolt === "on") {
      work.switch("build", true, "by the test");
      await settled(work);
    }
    await mainMoves(stage.folder, "app/HELLO-2.md", "Hi");
    work.merges.add(2, true);
    await settled(work);

    const asked = pages.findIndex((page) => page.asks);
    assert.ok(asked >= 0, "the page was told of the question");
    assert.ok(
      !pages.slice(0, asked).some((p) => p.address === pages[asked]?.address),
      "under an address it had not read yet",
    );
  });
}

// A refused reading is no new reading, so the page hears of it, and of what
// stops or waits meanwhile, only through the stream.
test("a used-up limit, and what happens while it is, gives the board a new address", async () => {
  const { folder, source } = await project();
  const { kept } = cardFour();
  let time = Date.parse("2026-01-01T10:00:00Z");
  const now = () => new Date(time);
  // The agent is at its first step until the test ends it.
  const agent: { step?: (line: string) => void; end?: () => void } = {};
  let begun: (() => void) | undefined;
  const started = new Promise<void>((done) => {
    begun = done;
  });
  const claude = {
    run: (options: { onActivity: (line: string) => void }) =>
      new Promise<{ ok: false; text: string; error: string }>((done) => {
        agent.step = options.onActivity;
        agent.end = () => {
          done({ ok: false, text: "", error: "cut off" });
        };
        begun?.();
      }),
  };
  const copyOf = copyMaker(
    source,
    `${folder}/copies`,
    { baseBranch: () => Promise.resolve("main") },
    available,
  );
  const { work, board } = setUp(
    kept,
    claude,
    copyOf,
    [],
    1,
    { now, copies: { build: (number) => copyOf(cardCopyName(number)) } },
    { now },
  );
  const address = () => boardAddress(sentBy(work));
  const problemIn = (at: string) =>
    new URLSearchParams(at.slice(at.indexOf("?"))).get("problem");
  work.switch("build", true, "by the test");
  await started;
  await work.refresh();
  const readFine = address();
  const read = work.view().read;

  agent.step?.("Writing");
  assert.equal(address(), readFine, "a step's line reads nothing again");

  const list = board.cards.list;
  board.cards.list = () =>
    Promise.reject(
      new OverLimit("API rate limit exceeded", new Date(time + 60_000)),
    );
  await work.refresh();
  assert.equal(work.view().read, read);
  const refused = address();
  assert.notEqual(refused, readFine);
  assert.match(problemIn(refused) ?? "", /hourly limit/);

  work.hold("A new Kobble waits");
  const held = address();
  assert.notEqual(held, refused);

  agent.end?.();
  await settled(work);
  assert.equal(work.view().builder.working, null);
  const ended = address();
  assert.notEqual(ended, held);

  work.switch("build", false, "by the test");
  work.hold(null);
  board.cards.list = list;
  time += 120_000;
  await work.refresh();
  await settled(work);
  assert.notEqual(address(), ended);
  assert.equal(problemIn(address()), null);
  work.stop();
});
