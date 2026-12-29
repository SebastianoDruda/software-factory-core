// `wait_for` on a card of a demo the agent made beside its copy: read from
// that demo's own board, never the team's.

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { saveBoard } from "../src/connect/board-file.ts";
import {
  columnOf,
  demoColumns,
} from "../src/extensions/factory/builder/card-column.ts";
import { waitFor } from "../src/extensions/factory/builder/wait-for.ts";
import { localAddOn, localBoard } from "../src/extensions/local/index.ts";

const boards = { local: localAddOn().tasks! };

// A copy, and a project with a board on this computer in `name` beside it.
async function copyAnd(name: string) {
  const top = mkdtempSync(join(tmpdir(), "wait-demo-"));
  const copy = join(top, "card-7");
  const demo = join(top, name);
  const factory = join(demo, "factory");
  mkdirSync(copy);
  mkdirSync(factory, { recursive: true });
  writeFileSync(
    join(factory, "factory.json"),
    JSON.stringify({ name: "Acme", about: "Sells tools.", tracker: "local" }),
  );
  saveBoard(factory, { local: localBoard(join(demo, "home.git")) });
  const { cards } = boards.local(localBoard(""), factory);
  const { number } = await cards.create("A card", "");
  return { top, copy, demo, cards, number };
}

// A clock that moves only when the wait waits.
function clock() {
  let at = 0;
  const paused: number[] = [];
  return {
    paused,
    now: () => at,
    wait: async (ms: number) => {
      paused.push(ms);
      at += ms;
    },
  };
}

describe("waiting for a demo's card", () => {
  it("reads the demo's board, not the team's card of the same number, and comes back when it moves", async () => {
    const { copy, cards, number } = await copyAnd("card-7-demo-server");
    const time = clock();
    const said = await waitFor(
      { card: number, column: "Review", demo: "../card-7-demo-server" },
      {
        column: async () => "Review",
        demoColumn: demoColumns(copy, boards),
        now: time.now,
        wait: async (ms) => {
          await time.wait(ms);
          await cards.move(number, "review");
        },
      },
    );
    assert.equal(
      said,
      "It happened after 1 s. The card is in Review on the demo's board.",
    );
    assert.deepEqual(time.paused, [1_000]);
  });

  it("refuses what is no demo of the copy's own, and says how to wait instead", async () => {
    const { top, copy, demo, number } = await copyAnd("card-70-demo");
    symlinkSync(demo, join(top, "card-7-demo"));
    const read = demoColumns(copy, boards);
    for (const folder of [demo, join(top, "card-7-demo"), copy, "../gone"])
      await assert.rejects(
        read(folder, number),
        /is not a demo of your copy.*Wait for `words` or `gone`/,
      );
  });

  it("says when the demo has no board here, or no such card", async () => {
    const { top, copy, demo } = await copyAnd("card-7-demo");
    const read = demoColumns(copy, boards);
    await assert.rejects(
      read(demo, 99),
      /There is no card #99 on the board\. Wait for `words`/,
    );
    mkdirSync(join(top, "card-7-demo-home"));
    await assert.rejects(
      read("../card-7-demo-home", 1),
      /has no board kept on this computer\. Wait for `words`/,
    );
  });

  it("reads the team's board as before without a demo, and says to name one for a card not there", async () => {
    const { cards, number } = await copyAnd("team");
    const column = (card: number) => columnOf(cards, card);
    const asked = { card: number, column: "Backlog" };
    assert.equal(
      await waitFor(asked, { column, ...clock() }),
      "It happened after 0 s. The card is in Backlog on the team's board.",
    );
    await assert.rejects(
      waitFor({ ...asked, card: 99 }, { column, ...clock() }),
      /There is no card #99.*name the demo project's folder in `demo`/,
    );
  });
});
