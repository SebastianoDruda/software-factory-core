import assert from "node:assert/strict";
import { test } from "node:test";

import type { DatedMerge } from "../src/code-host.ts";
import {
  AGAIN_AFTER_MS,
  KeptWeek,
  type WeekView,
} from "../src/extensions/factory/week-kept.ts";
import { daysUpTo, weekOf } from "../src/extensions/factory/week.ts";
import { mergedFrom } from "../src/extensions/github/merged.ts";

// Home's numbers: what was merged, released and fixed and how long a card
// took, how they are kept, and what GitHub is asked for them.

// Noon on this computer, so a day is the same in every time zone.
const at = (day: number, hour = 12) =>
  new Date(2026, 11, day, hour).toISOString();
const NOW = new Date(2026, 11, 27, 18);

function merge(day: number, more: Partial<DatedMerge> = {}): DatedMerge {
  return {
    title: `Merged on ${String(day)}`,
    url: `https://github.com/acme/shop/pull/${String(day)}`,
    branch: `factory/issue-${String(day)}`,
    mergedAt: at(day),
    labels: [],
    card: { number: day, createdAt: at(day, 10) },
    ...more,
  };
}

test("the fourteen days end today, a new year and all", () => {
  const days = daysUpTo(new Date(2027, 0, 2, 0, 30));
  assert.equal(days.length, 14);
  assert.equal(days[0], "2026-12-20");
  assert.equal(days.at(-1), "2027-01-02");
});

test("the week counts merges, versions and bugs, without the factory's bookkeeping", () => {
  const bug = { labels: ["type: bug"] };
  const card = { number: 5, createdAt: at(25, 9) };
  const week = weekOf(
    [
      merge(27),
      merge(26, { ...bug, card, mergedAt: at(26, 11) }),
      // The same card again: one bug fixed, two merges.
      merge(25, { ...bug, card }),
      merge(24, { branch: "version-1.2.3" }),
      merge(23, { branch: "kobble/upgrade-1.2.0", card: null }),
      // Eight days ago: in the chart, not in the week.
      merge(19),
    ],
    [at(26), at(19)],
    NOW,
  );
  assert.equal(week.week.merged, 3);
  assert.equal(week.week.versions, 1);
  assert.equal(week.week.bugs, 1);
  assert.equal(week.days.at(-9)?.merged, 1);
  assert.deepEqual(
    week.recent.map((one) => one.number),
    [27, 5, 5, 19],
  );
});

test("card to merged is the median of the times, none where nothing was merged", () => {
  const took = (day: number, hours: number) =>
    merge(day, {
      card: { number: day + hours, createdAt: at(day, 12 - hours) },
    });
  const week = weekOf([took(27, 1), took(27, 2), took(27, 9)], null, NOW);
  assert.equal(week.days.at(-1)?.minutes, 120);
  assert.equal(week.days.at(-2)?.minutes, null);
  // No releases are made here: versions are not known, rather than none.
  assert.equal(week.week.versions, null);
});

const settled = () => new Promise((done) => setImmediate(done));

function kept() {
  const world = {
    now: NOW,
    board: "first",
    closed: [] as number[],
    asked: 0,
    fails: false,
    told: 0,
  };
  const week = new KeptWeek({
    host: () =>
      ({
        releases: {
          mergedFrom: () => {
            world.asked++;
            return world.fails
              ? Promise.reject(new Error("no connection"))
              : Promise.resolve([merge(27)]);
          },
        },
      }) as never,
    work: () =>
      ({
        read: world.board,
        cards: world.closed.map((number) => ({ number, closed: true })),
      }) as never,
    changed: () => world.told++,
    now: () => world.now,
  });
  const read = async (): Promise<WeekView> => {
    week.read();
    await settled();
    return week.read();
  };
  return { world, week, read };
}

test("the numbers are read once and kept until something merges or a while passed", async () => {
  const { world, week, read } = kept();
  assert.equal(week.read().state, "reading");
  assert.equal((await read()).state, "read");
  assert.equal(world.asked, 1);
  assert.equal(world.told, 1);
  // The board read again straight away is no reason to ask.
  world.board = "second";
  await read();
  assert.equal(world.asked, 1);
  world.closed = [41];
  await read();
  assert.equal(world.asked, 2);
  world.now = new Date(NOW.getTime() + AGAIN_AFTER_MS);
  world.board = "third";
  await read();
  assert.equal(world.asked, 3);
});

test("a code host that cannot be read is said, and numbers read before stay", async () => {
  const first = kept();
  first.world.fails = true;
  assert.equal((await first.read()).state, "failed");
  const later = kept();
  await later.read();
  later.world.fails = true;
  later.world.closed = [41];
  assert.equal((await later.read()).state, "read");
});

test("without a code host there is nothing to count from", () => {
  const week = new KeptWeek({
    host: () => null,
    work: () => null,
    changed: () => {},
  });
  assert.deepEqual(week.read(), { state: "none" });
});

test("GitHub's merged pull requests come with their cards, also one left open", async () => {
  const issue = (number: number) => ({
    number,
    createdAt: at(20),
    labels: { nodes: [{ name: "type: bug" }] },
  });
  const request = (head: string, closes: ReturnType<typeof issue>[]) => ({
    title: head,
    url: head,
    mergedAt: at(26),
    headRefName: head,
    labels: { nodes: [] },
    closingIssuesReferences: { nodes: closes },
  });
  const asked: string[] = [];
  const answers = [
    {
      search: {
        pageInfo: { hasNextPage: true, endCursor: "next" },
        nodes: [request("factory/issue-1", [issue(1)])],
      },
    },
    {
      search: {
        pageInfo: { hasNextPage: false, endCursor: "end" },
        nodes: [request("factory/issue-2", []), request("own-branch", [])],
      },
    },
    { repository: { i2: issue(2) } },
  ];
  const json = <T>(args: string[]) => {
    asked.push(args.at(-1) ?? "");
    return Promise.resolve({ data: answers[asked.length - 1] } as T);
  };
  const merged = await mergedFrom(json, "acme/shop", "main", "2026-12-14");
  assert.match(asked[0] ?? "", /is:merged base:main merged:>=2026-12-14/);
  assert.match(asked[1] ?? "", /after: "next"/);
  assert.deepEqual(
    merged.map((one) => [one.card?.number ?? null, one.labels]),
    [
      [1, ["type: bug"]],
      [2, ["type: bug"]],
      [null, []],
    ],
  );
});
