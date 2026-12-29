import assert from "node:assert/strict";
import { test } from "node:test";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";

import { doingOf } from "../../core/src/kobble/doing.ts";
import {
  type BoardTools,
  serverFor,
} from "../src/extensions/explorations/board-tools.ts";
import { LOCALES } from "../../dashboard/src/i18n/locale.ts";
import { resources } from "../../dashboard/src/i18n/resources.ts";

// Every step Doodle takes says what it did: each tool Doodle really has, a
// new one too, has words for its line in the chat and for what Doodle is
// doing meanwhile.

// The question box's step is never shown: the question is what people see.
const UNSHOWN = ["ask"];

async function doodleTools(): Promise<string[]> {
  // Only listed, never called.
  const server = serverFor({ expertWhen: "" } as BoardTools);
  const client = new Client({ name: "test", version: "1.0.0" });
  const [here, there] = InMemoryTransport.createLinkedPair();
  await server.connect(there);
  await client.connect(here);
  const { tools } = await client.listTools();
  await client.close();
  return tools.map((tool) => tool.name);
}

test("every tool of Doodle's has words for its step in every language", async () => {
  const tools = await doodleTools();
  assert.ok(tools.includes("write_plan"));
  for (const locale of LOCALES) {
    const words = resources[locale].translation.steps as Record<string, string>;
    for (const tool of tools.filter((name) => !UNSHOWN.includes(name)))
      assert.ok(words[tool]?.trim(), `${locale} ${tool}`);
    for (const name of UNSHOWN) assert.equal(words[name], undefined, name);
  }
});

test("every tool of Doodle's is named while Doodle uses it, whatever it is about", async () => {
  for (const tool of await doodleTools()) {
    const line = `Using ${tool.replaceAll("_", " ")} (setup)`;
    for (const reported of [line, `${line}: The plan`]) {
      const kind = doingOf(reported);
      assert.ok(kind && kind !== "unknown", reported);
    }
  }
});
