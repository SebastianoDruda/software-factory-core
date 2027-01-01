// A card walked through the whole build line with a pretend agent: Build, the
// checks, Try it and the merge, in the order they happen.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { run } from "@software-factory/core";

import { pretendClaude, project, settled, setUp } from "./builder-stage.ts";
import { proven } from "./check-stage.ts";
import { aCard, checksThat, mainMoves, merging } from "./merge-stage.ts";
import { found } from "./pretend-finish.ts";
import { isBuild, isClash, isRedTests, isTry } from "./step-prompts.ts";

export type Walk = {
  // Files Try it writes, from the copy's top.
  writes?: string[];
  // Whether main moves while Try it runs.
  moves?: boolean;
  // Build writes code no test imports, not only a text.
  code?: boolean;
  // Which run of the checks is red.
  red?: (run: number) => boolean;
  // Whether main moves with a clash against what was built.
  clashes?: boolean;
  merges?: boolean;
  // What Try it answers from its second turn on; none: as its first.
  again?: string;
  // The ticked page Build leaves; Try it then ends without writing one.
  builtPage?: string;
};

export async function walk({
  writes = [],
  moves = false,
  code = false,
  red,
  clashes = false,
  merges = true,
  again,
  builtPage,
}: Walk) {
  const { copy, folder } = await project();
  const kept = aCard();
  const order: string[] = [];
  const prompts: string[] = [];
  const { claude } = pretendClaude((options) => {
    if (isBuild(options.prompt))
      writeFileSync(
        join(options.cwd, "app", code ? "hello.js" : "HELLO.md"),
        "Hello",
      );
    if (isBuild(options.prompt) && builtPage) {
      const page = join(options.cwd, "factory", "runs", "issue-2.md");
      mkdirSync(dirname(page), { recursive: true });
      writeFileSync(page, builtPage);
      return "STATUS: done";
    }
    if (isTry(options.prompt) && builtPage)
      return 'FOUND: {"promises":[]}\nSTATUS: done';
    if (isRedTests(options.prompt))
      writeFileSync(join(options.cwd, "app", "FIX.md"), "fixed");
    if (isTry(options.prompt))
      return again !== undefined &&
        order.filter((one) => one === "try").length > 1
        ? again
        : found({ promises: [proven("It greets.")] });
    return "Done.\nSTATUS: done";
  });
  const tries: Parameters<typeof setUp>[1] = {
    run: async (options) => {
      prompts.push(options.prompt);
      // Settles the clash as the skill says: merge, keep both, commit.
      if (isClash(options.prompt)) {
        const git = (...args: string[]) =>
          run("git", ["-C", options.cwd, ...args]);
        // The merge stops at the clash.
        await git("merge", "origin/main").catch(() => undefined);
        writeFileSync(join(options.cwd, "app", "HELLO.md"), "Hello, both");
        await git("add", "app");
        await git("commit", "--no-edit");
      }
      if (isTry(options.prompt)) {
        order.push("try");
        for (const file of writes) {
          mkdirSync(dirname(join(options.cwd, file)), { recursive: true });
          writeFileSync(join(options.cwd, file), "a word");
        }
        if (moves) await mainMoves(folder, "MOVED.md");
        if (clashes && order.filter((one) => one === "try").length === 1)
          await mainMoves(folder, "app/HELLO.md", "Another hello");
      }
      return await claude.run(options);
    },
  };
  const { work, runs } = setUp(kept, tries, copy, [], 1, {
    codeHost: merging(folder).codeHost,
    mergeOnGreen: () => merges,
    shell: checksThat((run) => {
      order.push(`tests ${String(run)}`);
      return Promise.resolve();
    }, red),
  });
  work.switch("build", true, "by the test");
  await settled(work);
  return { card: kept.get(2), order, prompts, runs, work, kept, folder };
}
