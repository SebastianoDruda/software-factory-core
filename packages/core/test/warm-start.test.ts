import assert from "node:assert/strict";
import { test } from "node:test";

import { WarmClaude } from "../src/index.ts";
import { base } from "./pretend-claude.ts";

// Claude Code that could not be started at all.

test("a folder that is gone is named, not blamed on Claude Code", async () => {
  const warm = new WarmClaude("no-such-claude");
  const gone = await warm.run({
    ...base,
    cwd: "/no/such/folder",
    session: { id: "s-gone", resume: false },
    prompt: "Hi",
  });
  assert.equal(gone.error, "The folder /no/such/folder is not there.");
  const absent = await warm.run({
    ...base,
    cwd: ".",
    session: { id: "s-absent", resume: false },
    prompt: "Hi",
  });
  assert.match(absent.error ?? "", /spawn no-such-claude ENOENT/);
  warm.stop("The test is done");
});
