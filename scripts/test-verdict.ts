// The end of a test run (test.mjs and test-file.mjs): whether it passed, and
// when it did not, one last line saying so and why. The scripts decide and not
// the tests' setup, as only they are sure to speak last.

import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const NOT_PASSED = "This test run did NOT pass:";

// The factory reads "an error was not a part of any test" as a failure beside
// the failed tests, so it never passes such a run by running their files alone
// again (packages/server/src/checks/test-marks.ts).
const LEFT_RUNNING = `${NOT_PASSED} an error was not a part of any test. Programs were left running (listed above).`;

// The last of Node's counts of that name: a test may print a line like it.
function count(said: string, name: string): number {
  const found = [...said.matchAll(new RegExp(`^# ${name} (\\d+)$`, "gm"))];
  return Number(found.at(-1)?.[1] ?? 0);
}

// `said` is what Node's `tap` reporter wrote.
function closingLine(said: string, leftRunning: boolean): string {
  if (leftRunning) return LEFT_RUNNING;
  if (count(said, "fail") > 0 || count(said, "cancelled") > 0)
    return `${NOT_PASSED} tests failed (see above).`;
  if (/^# Error: .* does not meet threshold/m.test(said))
    return `${NOT_PASSED} too little of the code is tested.`;
  return `${NOT_PASSED} see the error above.`;
}

export function testVerdict(args: string[]) {
  // The name the tests' setup removes, should this run be killed.
  const folder = mkdtempSync(join(tmpdir(), `kobtest-${String(process.pid)}-`));
  // Where each test process notes the programs it found left running.
  const note = join(folder, "left-running");
  // Node's counts, apart from what is shown.
  const counts = join(folder, "counts");
  writeFileSync(counts, "");
  // With a reporter of the caller's own, Node takes no second one unasked.
  const ownReporter = args.some((arg) => arg.startsWith("--test-reporter"));
  return {
    flags: ownReporter
      ? []
      : [
          "--test-reporter=spec",
          "--test-reporter-destination=stdout",
          "--test-reporter=tap",
          `--test-reporter-destination=${counts}`,
        ],
    env: {
      ...process.env,
      KOBBLE_TEST_LEFT: note,
      // Node keeps what it compiled between the test files, which all read
      // the same code: about a third less work to start one. Not with
      // coverage, which it makes less exact.
      ...(args.includes("--coverage")
        ? {}
        : { NODE_COMPILE_CACHE: join(tmpdir(), "kobble-test-compiled") }),
    },
    leftRunning: () => existsSync(note),
    // Says the last line and sets the run's exit code, from Node's own status.
    end(status: number | null) {
      const left = existsSync(note);
      if (status !== 0 || left) {
        console.log(`\n${closingLine(readFileSync(counts, "utf8"), left)}`);
        // Not `process.exit`, which can cut off what a pipe has not taken yet.
        process.exitCode = status || 1;
      }
      rmSync(folder, { recursive: true, force: true });
    },
  };
}
