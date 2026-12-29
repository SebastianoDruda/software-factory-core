// Signals that sort and plan themselves, over a pretend board and a pretend
// Claude that sorts, tries out, plans and remembers.

import { mock } from "node:test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import type { RunOptions } from "@software-factory/core";

import { autoRoutes } from "../src/extensions/signals/auto-routes.ts";
import type { Auto } from "../src/extensions/signals/auto.ts";
import type { SortGroup } from "../src/extensions/signals/sorter-helpers.ts";
import type { TryOuts } from "../src/extensions/signals/try-out.ts";
import { sortingOf } from "../src/extensions/signals/wiring.ts";
import type { Host } from "../src/plugs/extension.ts";
import type { TryCopy, WorkPlug } from "../src/plugs/work.ts";
import { acme } from "./sort-fixture.ts";
import { group, saveShots, SEEN } from "./try-out-fixture.ts";

export const WISH = {
  plan: {
    lines: ["Pull its edge, and it stays that wide."],
    picture: '<div style="color:#2f56d9">A wider sidebar</div>',
    parts: {
      product: "The width stays.",
      tech: "The sidebar, nothing new to install.",
      ux: "Pull the edge.",
    },
  },
};

export const BUG = {
  plan: {
    lines: ["The basket is kept after a reload."],
    parts: {
      wrong: "Do this: reload. What happens: it is empty.",
      why: "It is only in memory. How sure: a guess.",
      fix: "Keep it in the browser.",
      elsewhere: "Nothing else.",
      proof: "It is still there after a reload.",
    },
    cause: "known",
    here: true,
  },
};

export const clearBug = (patch: Partial<SortGroup> = {}): SortGroup =>
  group({
    way: "clear",
    agreed: "shop/BLUEPRINT.md",
    ticket: {
      number: 41,
      url: null,
      borrowed: false,
      wrote: null,
      theirs: false,
    },
    ...patch,
  });

export const wish = (id: string, patch: Partial<SortGroup> = {}): SortGroup =>
  group({
    id,
    title: `A wider sidebar ${id}`,
    type: "wish",
    way: "easy",
    why: "Small and easy to undo.",
    signals: ["S-0003"],
    ...patch,
  });

type Options = {
  groups?: SortGroup[];
  tried?: string;
  // What the planner answers, one for each run; the last one again.
  plans?: unknown[];
  // What Sieve does in a round.
  sieve?: (run: RunOptions) => { ok: boolean; text: string; error?: string };
  // What Doodle answers when it remembers, after writing.
  learns?: (run: RunOptions) => string;
  theirs?: number[];
  // Who opened each issue, and which accounts may write.
  authors?: Record<number, string>;
  writers?: string[];
  // The board refuses what is written to it.
  down?: boolean;
};

export type Stage = ReturnType<typeof autoStage>;

export function autoStage(options: Options = {}) {
  const { store, factory } = acme();
  store.saveSorting({
    at: null,
    sorted: ["S-0002", "S-0003"],
    groups: options.groups ?? [clearBug()],
    done: [],
  });
  const copy: TryCopy = {
    path: join(factory, "copy"),
    shots: join(factory, "copy", "scratch"),
    about: "",
  };
  mkdirSync(copy.shots, { recursive: true });
  const work = {
    busy: () => false,
    inCopy: ((use: (it: TryCopy) => Promise<unknown>) =>
      use(copy)) as WorkPlug["inCopy"],
    sortedElsewhere: (numbers: number[]) =>
      Promise.resolve(
        numbers.filter((one) => options.theirs?.includes(one) ?? false),
      ),
  };
  const did: string[] = [];
  const comments: string[] = [];
  const runs: RunOptions[] = [];
  const cards = {
    list: () => Promise.resolve([]),
    show: (number: number) =>
      Promise.resolve({ author: options.authors?.[number] }),
    mayWrite: (login: string) =>
      Promise.resolve(options.writers?.includes(login) ?? false),
    move: (number: number, to: string) => {
      did.push(`move ${String(number)} ${to}`);
      return Promise.resolve();
    },
    setType: () => Promise.resolve(),
    comment: (number: number, text: string) => {
      if (options.down) return Promise.reject(new Error("No answer"));
      did.push(`comment ${String(number)}`);
      comments.push(text);
      return Promise.resolve();
    },
    addLabels: (number: number, labels: string[]) => {
      did.push(`label ${String(number)} ${labels.join()}`);
      return Promise.resolve();
    },
  };
  const plans = options.plans ?? [BUG];
  let planned = 0;
  const answer = (run: RunOptions) => {
    if (run.agent === "explorer" && run.writable)
      return { ok: true, text: options.learns?.(run) ?? "{}" };
    if (run.agent === "explorer") {
      const said = plans[Math.min(planned++, plans.length - 1)];
      return {
        ok: true,
        text: typeof said === "string" ? said : JSON.stringify(said),
      };
    }
    if (!run.prompt.startsWith("Go through what waits")) {
      saveShots(copy);
      return { ok: true, text: options.tried ?? SEEN };
    }
    return options.sieve?.(run) ?? { ok: true, text: "" };
  };
  const host = {
    project: factory,
    factory,
    claude: {
      run: (run: RunOptions) => {
        runs.push(run);
        return Promise.resolve(answer(run));
      },
      interrupt: () => true,
    },
    records: () => store,
    store: () => store,
    plug: (name: string) => (name === "work" ? work : null),
    browser: () =>
      Promise.resolve({ url: "http://localhost:1/mcp", close: () => 0 }),
    changed: () => undefined,
    cards: () => cards,
  } as unknown as Host;
  const backlog = { run: () => Promise.resolve() };
  const made = sortingOf(host, backlog as never);
  const thing = (id = "G-1") =>
    store.sorting().groups.find((one) => one.id === id);
  // Which runs were planning ones.
  const planning = () =>
    runs.filter((one) => one.agent === "explorer" && !one.writable);
  return {
    ...made,
    store,
    factory,
    did,
    comments,
    runs,
    planning,
    thing,
    host,
  };
}

// Until nothing is sorted, tried out, planned or handed off any more.
export async function over({
  auto,
  tries,
}: {
  auto: Auto;
  tries: TryOuts;
}): Promise<void> {
  do {
    await tries.settled();
    await auto.settled();
  } while (tries.atWork() || auto.atWork());
}

// Signals that sort themselves, to the end.
export async function signalsRun(
  fixBugs: boolean,
  on: { plans?: unknown[]; failing?: boolean; limited?: boolean } = {},
) {
  const stage = autoStage({
    ...(on.plans ? { plans: on.plans } : {}),
    ...(on.failing ? { down: true } : {}),
    ...(on.limited
      ? {
          sieve: () => ({
            ok: false,
            text: "",
            error: "Claude AI usage limit reached|0000002400",
          }),
        }
      : {}),
  });
  const like = stage.store.get("signals", "S-0002");
  if (like) stage.store.put("signals", { ...like, id: "S-0100" });
  // The quiet ten minutes are over at once on a later clock.
  mock.timers.enable({ apis: ["Date"], now: Date.now() });
  try {
    stage.auto.switch({ sortAndPlan: true, fixBugs });
    stage.auto.start();
    mock.timers.tick(11 * 60_000);
    stage.auto.tick();
    await over(stage);
  } finally {
    mock.timers.reset();
    stage.auto.close();
  }
}

export async function planDropped() {
  const stage = autoStage({ groups: [wish("G-1")], plans: [WISH] });
  stage.auto.start();
  await over(stage);
  const routes = autoRoutes(stage.host, stage.auto);
  await routes["POST /api/kobble/signals/plan/drop"]?.(
    { group: "G-1", why: "Too much" },
    new URL("http://localhost"),
  );
  stage.auto.close();
}
