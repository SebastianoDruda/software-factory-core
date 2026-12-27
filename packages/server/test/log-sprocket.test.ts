import assert from "node:assert/strict";
import { test } from "node:test";

import { closeLog, logEvent, openLog } from "@software-factory/core";

import type { SupportView } from "../src/kobble/support.ts";
import { pretendClaude } from "./pretend-claude.ts";
import { kobbleStage } from "./stage.ts";

// Sprocket reads Kobble's log, with the times, to say why something happened.

test("Sprocket reads the log of the project and Kobble's own lines", async (t) => {
  const pretend = pretendClaude([
    {
      calls: [["kobble_log", { since: "1h" }]],
      reply: "It started again for an update.",
    },
  ]);
  const staged = await kobbleStage(pretend.claude);
  staged.session.createCompany({ name: "Acme", about: "" });
  openLog({ home: staged.home });
  const before = process.env["SOFTWARE_FACTORY_HOME"];
  process.env["SOFTWARE_FACTORY_HOME"] = staged.home;
  t.after(() => {
    process.env["SOFTWARE_FACTORY_HOME"] = before;
    closeLog();
    staged.server.closeAllConnections();
    staged.server.close();
  });
  logEvent({ what: "kobble.restarting", why: "An update installed 9.0.0" });
  logEvent({ what: "card.cut-off", why: "x", project: "project", card: 12 });
  logEvent({ what: "card.cut-off", why: "x", project: "other", card: 13 });
  await staged.post("/api/kobble/support", {
    text: "Why did Kobble restart?",
    page: "build",
  });
  for (;;) {
    const view = (await (
      await fetch(`${staged.base}/api/kobble/support`)
    ).json()) as SupportView;
    if (view.writing === null && view.messages.length === 2) break;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  const said = pretend.answers[0]?.[0] ?? "";
  assert.match(said, /Z Kobble is starting again: An update installed 9\.0\.0/);
  assert.match(said, /#12/);
  assert.doesNotMatch(said, /#13/);
});
