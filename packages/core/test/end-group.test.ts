import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { test } from "node:test";

import { endGroup } from "../src/agents/warm.ts";

test("closing Claude Code ends what it started too: its whole process group", async (t) => {
  if (process.platform === "win32") {
    t.skip("no process groups");
    return;
  }
  const shell = spawn("/bin/sh", ["-c", "sleep 30 & echo $!; wait"], {
    detached: true,
  });
  const sleeping = await new Promise<number>((resolve) => {
    shell.stdout.once("data", (chunk: Buffer) => {
      resolve(Number(chunk.toString().trim()));
    });
  });
  const closed = new Promise((resolve) => shell.on("close", resolve));
  assert.equal(endGroup(shell), true);
  await closed;
  // Told to end, it is gone only once the computer has cleared it away.
  const gone = () => {
    try {
      process.kill(sleeping, 0);
      return false;
    } catch {
      return true;
    }
  };
  const end = Date.now() + 20_000;
  while (!gone() && Date.now() < end)
    await new Promise((resolve) => setTimeout(resolve, 20));
  assert.ok(gone());
});
