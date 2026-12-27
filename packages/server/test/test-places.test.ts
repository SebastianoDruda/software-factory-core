import assert from "node:assert/strict";
import { existsSync, mkdtempSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { holdPlaces, portOf } from "../../../scripts/test-ports.ts";

// A share of copy places above those the test runs take (25 to 120), its
// first port for one of the two ports the places need free.
const FROM = 121;
const TO = 124;

test("a test process waits for copy places another lets go, and gives up in the end", async () => {
  const folder = mkdtempSync(join(tmpdir(), "places-"));
  const other = createServer();
  // Another run of this test may have the port: then it is taken all the same.
  await new Promise<void>((done) => {
    other.once("error", () => {
      done();
    });
    other.listen(portOf(FROM) + 98, "127.0.0.1", () => {
      done();
    });
  });
  if (other.listening) {
    await assert.rejects(
      holdPlaces(folder, { from: FROM, to: TO, wait: 0 }),
      /No free copy places/,
    );
    setTimeout(() => other.close(), 700);
  }
  await holdPlaces(folder, { from: FROM, to: TO });
  assert.ok(existsSync(join(folder, "1")));
  assert.ok(!existsSync(join(folder, String(FROM))));
});
