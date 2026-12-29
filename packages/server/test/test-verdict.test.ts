import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import { readFailures } from "../src/checks/test-marks.ts";

// The end of a test run (scripts/test-verdict.ts): a run that did not pass
// fails, and its last line says so and why. Tried with real runs of both
// scripts, the full one in a made-up repository of its own.

const scripts = fileURLToPath(new URL("../../../scripts", import.meta.url));
const skip = process.platform === "win32";

const LEFT =
  "This test run did NOT pass: an error was not a part of any test. Programs were left running (listed above).";
const FAILED = "This test run did NOT pass: tests failed (see above).";
const UNTESTED =
  "This test run did NOT pass: too little of the code is tested.";

const LEAVES = `
  const home = mkdtempSync(join(tmpdir(), "setup-" + process.pid + "-"));
  spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { cwd: home, stdio: "ignore", detached: true }).unref();`;

function testFileSaying(body: string): string {
  return `import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
test("one", () => {${body}
});
`;
}

function folder(t: TestContext): string {
  const made = mkdtempSync(join(tmpdir(), "v-"));
  t.after(() => {
    rmSync(made, { recursive: true, force: true });
  });
  return made;
}

function run(script: string, args: string[], cwd: string) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  delete env.NODE_V8_COVERAGE;
  const ran = spawnSync(process.execPath, [join(scripts, script), ...args], {
    cwd,
    env,
    encoding: "utf8",
  });
  return {
    status: ran.status,
    out: ran.stdout,
    last: ran.stdout.trimEnd().split("\n").at(-1),
  };
}

// `npm run test:file` with a test file for each body.
function files(t: TestContext, ...bodies: string[]) {
  const made = folder(t);
  const names = bodies.map((body, at) => {
    const name = join(made, `${String(at)}.test.mjs`);
    writeFileSync(name, testFileSaying(body));
    return name;
  });
  return run("test-file.mjs", names, join(scripts, ".."));
}

test("programs left running fail a run of one file", { skip }, (t) => {
  const ran = files(t, LEAVES);
  assert.equal(ran.status, 1, ran.out);
  assert.equal(ran.last, LEFT, ran.out);
  assert.match(ran.out, /left programs running/);
});

test(
  "programs left running beside a failed test are not excused",
  {
    skip,
  },
  (t) => {
    for (const bodies of [
      [`${LEAVES}\n  throw new Error("no");`],
      [LEAVES, 'throw new Error("no");'],
    ]) {
      const ran = files(t, ...bodies);
      assert.equal(ran.status, 1, ran.out);
      assert.equal(ran.last, LEFT, ran.out);
      // The factory never passes it by running the failed test's file alone.
      assert.equal(readFailures(ran.out).all, false, ran.out);
    }
  },
);

test("a failed test is said last, and a pass says nothing more", (t) => {
  const failed = files(t, 'throw new Error("no");', "");
  assert.equal(failed.status, 1, failed.out);
  assert.equal(failed.last, FAILED, failed.out);
  const passed = files(t, "");
  assert.equal(passed.status, 0, passed.out);
  assert.doesNotMatch(passed.out, /did NOT pass/);
});

// The full run of a made-up repository: one test, and code that one test
// leaves half untested.
function fullRun(t: TestContext, body: string, ...args: string[]) {
  const made = folder(t);
  for (const part of ["scripts", "packages/x/src", "packages/x/test"])
    mkdirSync(join(made, part), { recursive: true });
  const setup = pathToFileURL(join(scripts, "test-setup.mjs")).href;
  writeFileSync(
    join(made, "scripts", "test-setup.mjs"),
    `import ${JSON.stringify(setup)};\n`,
  );
  writeFileSync(
    join(made, "packages/x/src/x.ts"),
    "export function used() {}\nexport function unused() {}\n",
  );
  writeFileSync(
    join(made, "packages/x/test/x.test.ts"),
    testFileSaying(`${body}\n  used();`).replace(
      "\n",
      '\nimport { used } from "../src/x.ts";\n',
    ),
  );
  return run("test.mjs", args, made);
}

test("the full run says when too little of the code is tested", (t) => {
  const ran = fullRun(t, "", "--coverage");
  assert.equal(ran.status, 1, ran.out);
  assert.equal(ran.last, UNTESTED, ran.out);
});

test(
  "a broken coverage report never passes a run with programs left",
  {
    skip,
  },
  (t) => {
    // An empty coverage file, as one process once left (test-coverage-broke.ts).
    const breaks =
      '\n  writeFileSync(join(process.env.NODE_V8_COVERAGE, "coverage-1-1700000000000-0.json"), "");';
    const alone = fullRun(t, breaks, "--coverage");
    assert.equal(alone.status, 0, alone.out);
    assert.match(alone.out, /coverage was not checked/);
    const left = fullRun(t, `${breaks}${LEAVES}`, "--coverage");
    assert.equal(left.status, 1, left.out);
    assert.equal(left.last, LEFT, left.out);
  },
);
