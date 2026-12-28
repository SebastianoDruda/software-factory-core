// Signals with one clear bug on a pretend board, the switch for letting clear
// bugs go by themselves, and a pretend Claude that tries out and plans.

import { mkdirSync } from "node:fs";
import { join } from "node:path";

import type { RunOptions } from "@software-factory/core";

import type { ByItself } from "../src/extensions/signals/by-itself.ts";
import type { SortGroup } from "../src/extensions/signals/sorter-helpers.ts";
import type { TryOuts } from "../src/extensions/signals/try-out.ts";
import { sortingOf } from "../src/extensions/signals/wiring.ts";
import type { Host } from "../src/plugs/extension.ts";
import type { TryCopy, WorkPlug } from "../src/plugs/work.ts";
import { acme } from "./sort-fixture.ts";
import { group, saveShots, SEEN } from "./try-out-fixture.ts";

export const PLAN = "**Cause:** The basket is only kept in memory.";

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

type Options = {
  groups?: SortGroup[];
  // What the try-out and the planner answer.
  tried?: string;
  plan?: string;
  // Called as the planner runs, before it answers.
  planning?: (stage: Stage) => void | Promise<void>;
  trying?: (stage: Stage) => void | Promise<void>;
};
export type Stage = ReturnType<typeof bugStage>;

export function bugStage(options: Options = {}) {
  const { store, factory } = acme();
  store.saveSorting({
    at: null,
    sorted: [],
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
  };
  const did: string[] = [];
  const comments: string[] = [];
  const runs: RunOptions[] = [];
  const cards = {
    list: () => Promise.resolve([]),
    move: (number: number, to: string) => {
      did.push(`move ${String(number)} ${to}`);
      return Promise.resolve();
    },
    setType: () => Promise.resolve(),
    comment: (number: number, text: string) => {
      did.push(`comment ${String(number)}`);
      comments.push(text);
      return Promise.resolve();
    },
    addLabels: (number: number, labels: string[]) => {
      did.push(`label ${String(number)} ${labels.join()}`);
      return Promise.resolve();
    },
  };
  const host = {
    project: factory,
    factory,
    claude: {
      run: async (run: RunOptions) => {
        runs.push(run);
        if (run.agent === "explorer") {
          await options.planning?.(stage);
          return {
            ok: true,
            text: options.plan ?? JSON.stringify({ plan: PLAN }),
          };
        }
        await options.trying?.(stage);
        saveShots(copy);
        return { ok: true, text: options.tried ?? SEEN };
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
  const stage = { ...made, store, factory, did, comments, runs, thing };
  return stage;
}

// Until nothing is tried out, planned or handed off any more.
export async function over(byItself: ByItself, tries: TryOuts): Promise<void> {
  while (tries.atWork() || byItself.atWork()) {
    await tries.settled();
    await byItself.settled();
  }
}
