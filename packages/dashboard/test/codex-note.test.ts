import assert from "node:assert/strict";
import { test } from "node:test";

import { cleanup, load, screen, server, shown, waitFor } from "./mounted.ts";

// Settings › AI models says why there is no Codex model, asks to sign in only
// when nobody is signed in, and does not keep such an answer for a reopening.

const group = {
  id: "models",
  fields: [{ key: "FACTORY_AGENT_SUPPORT_PROVIDER", value: "codex" }],
};

const answer = (codex: Record<string, unknown>) => ({
  "/api/ai/models": {
    providers: [{ id: "codex", name: "Codex", models: [], ...codex }],
  },
});

async function reopened(codex: Record<string, unknown>, note: RegExp) {
  cleanup();
  server(answer(codex));
  await shown(
    await load("/src/features/settings/ai-models-card.tsx", "AIModelsCard"),
    () => ({ group }),
  );
  await waitFor(() => screen.getByText(note));
  return document.body.textContent;
}

test("a Codex that does not run is not asked to sign in, and reopening looks afresh", async () => {
  const broken = await reopened(
    { signedIn: null, problem: "broken" },
    /^Codex does not run/,
  );
  assert.match(broken, /On this computer, but does not run/);
  assert.doesNotMatch(broken, /codex login/);
  // Each reopening below has the last answer in the page's memory: it shows
  // the new one only because that one is not kept.
  const missing = await reopened(
    { signedIn: null, problem: "missing" },
    /^Install Codex and sign in/,
  );
  assert.match(missing, /Not on this computer/);
  assert.match(
    await reopened({ signedIn: false }, /Sign in with Codex/),
    /codex login/,
  );
  const unknown = await reopened({ signedIn: null }, /Reopen Settings to try/);
  assert.match(unknown, /Sign-in status is unavailable/);
});
