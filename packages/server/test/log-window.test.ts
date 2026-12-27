import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { test } from "node:test";

// The window Kobble writes to can go away before Kobble does (a service
// stopped, a terminal closed): a line written then must not become an error,
// which would be written again, and so on.

const WRITER = `
const { toWindow, toErrors } = await import(process.argv[1]);
let failed = 0;
process.on("uncaughtException", () => { failed += 1; });
process.stdin.once("data", () => {
  for (let i = 0; i < 20; i++) { toWindow("a line"); toErrors("a line"); }
  setTimeout(() => process.exit(failed === 0 ? 0 : 1), 500);
});
process.stdout.write("ready");
`;

test("a window that is gone is written to without an error", async () => {
  const child = spawn(
    process.execPath,
    [
      "--experimental-strip-types",
      "--disable-warning=ExperimentalWarning",
      "--input-type=module",
      "-e",
      WRITER,
      new URL("../src/log/window.ts", import.meta.url).href,
    ],
    { stdio: ["pipe", "pipe", "pipe"] },
  );
  const code = new Promise<number | null>((resolve) => {
    child.on("close", resolve);
  });
  child.stdout.once("data", () => {
    child.stdout.destroy();
    child.stderr.destroy();
    child.stdin.end("go");
  });
  assert.equal(await code, 0);
});
