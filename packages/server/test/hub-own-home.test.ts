import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";

import { generalRoot } from "@software-factory/core";

import { PAGE_HEADER } from "../src/app/presser.ts";
import { aHome, aProject, hub } from "./hub-helpers.ts";

// A Kobble has one settings folder: what is set for this computer in a Kobble
// that was given a home stays there, whatever the program's own setting says.

const set = async (address: string, path: string, body: unknown) => {
  const answer = await fetch(`${address}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", [PAGE_HEADER]: "1" },
    body: JSON.stringify(body),
  });
  assert.equal(answer.status, 200, await answer.text());
};

const settingsIn = (home: string) => {
  const file = join(generalRoot(home), "settings", "factory.env");
  return existsSync(file) ? readFileSync(file, "utf8") : "";
};

test("the language and the AI model picked in a Kobble with a home are saved there", async () => {
  const home = aHome();
  const other = aHome();
  process.env.SOFTWARE_FACTORY_HOME = other;
  const started = await hub({ home, open: aProject("shop", []) });
  try {
    await set(started.address, "/api/language", { choice: "it" });
    await set(started.address, "/api/settings", {
      group: "ai-model",
      values: { FACTORY_AGENT_BUILDER_MODEL: "made-up-model" },
    });
  } finally {
    await started.stop("The test is done");
  }
  assert.match(settingsIn(home), /FACTORY_LANGUAGE=it/);
  assert.match(settingsIn(home), /FACTORY_AGENT_BUILDER_MODEL=made-up-model/);
  assert.equal(existsSync(generalRoot(other)), false);
  assert.equal(existsSync(join(other, "factories.json")), false);
});

// As a card's script might start one: a process of its own, with neither
// setting that names a home, and a made-up user folder.
test("a Kobble started by a script with a home writes nothing in the user's folder", () => {
  const user = mkdtempSync(join(tmpdir(), "hub-user-"));
  const home = aHome();
  const script = join(mkdtempSync(join(tmpdir(), "hub-script-")), "start.ts");
  const helpers = pathToFileURL(join(import.meta.dirname, "hub-helpers.ts"));
  writeFileSync(
    script,
    `import { aProject, hub } from ${JSON.stringify(helpers.href)};
const started = await hub({ home: ${JSON.stringify(home)}, open: aProject("shop", []) });
const answer = await fetch(started.address + "/api/language", {
  method: "POST",
  headers: { "content-type": "application/json", ${JSON.stringify(PAGE_HEADER)}: "1" },
  body: JSON.stringify({ choice: "de" }),
});
await started.stop("The test is done");
process.exit(answer.ok ? 0 : 1);
`,
  );
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    HOME: user,
    USERPROFILE: user,
  };
  delete env.SOFTWARE_FACTORY_HOME;
  delete env.FACTORY_COPY;
  execFileSync(process.execPath, ["--experimental-strip-types", script], {
    env,
    stdio: "pipe",
    timeout: 90_000,
  });
  assert.match(settingsIn(home), /FACTORY_LANGUAGE=de/);
  assert.equal(existsSync(join(user, ".software-factory")), false);
});
