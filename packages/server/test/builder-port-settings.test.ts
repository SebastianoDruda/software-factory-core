import assert from "node:assert/strict";
import { test } from "node:test";

import { allKits } from "@software-factory/kits";
import type { Claude } from "@software-factory/core";

import {
  available,
  type Kept,
  pretendClaude,
  project,
  settled,
  setUp,
} from "./builder-stage.ts";

// A build turn's session has the copy's database, never its ports: a test
// the builder starts would read them and fail for where it runs (#969). The
// builder is told them instead.

test("a build turn is told the copy's port settings, and its session has none", async () => {
  const { copy } = await project(
    {},
    {
      kind: "other-code",
      port: 4300,
      commands: { start: "node server.mjs" },
      copyEnv: { API_PORT: "{port:app}", DATABASE_NAME: "app-{port:app}" },
    },
  );
  const card: Kept = {
    title: "Export",
    stage: "todo",
    body: "Export it.",
    comments: [],
  };
  const pretend = pretendClaude(() => null);
  const envs: Record<string, string>[] = [];
  const claude: Claude = {
    run: (options) => {
      envs.push(options.env ?? {});
      return pretend.claude.run(options);
    },
  };
  // The stage's kit with a part to start, so the product has a port.
  const starts = allKits.find((kit) => kit.id === "other-code");
  assert.ok(starts);
  const { work } = setUp(new Map([[7, card]]), claude, copy, [], 1, {
    available: { ...available, kits: [{ ...starts, id: "web-kit" }] },
  });
  work.switch("build", true, "by the test");
  await settled(work);
  assert.ok(envs[0]?.FACTORY_COPY);
  assert.equal(envs[0].API_PORT, undefined);
  assert.match(envs[0].DATABASE_NAME ?? "", /^app-\d+$/);
  assert.match(pretend.prompts[0] ?? "", /- `API_PORT=\d+`/);
});
