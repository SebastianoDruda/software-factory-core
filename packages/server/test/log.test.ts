import assert from "node:assert/strict";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  blanked,
  closeLog,
  DAY_BYTES,
  errorSaid,
  logEvent,
  logFolderIn,
  openLog,
  readLog,
  tidyLog,
} from "@software-factory/core";

import { momentOf, logSaid } from "../src/log/view.ts";
import { topCommand } from "../src/top-commands.ts";

// Kobble's log: what is in it, what never is, how much it keeps, and that it
// never stops Kobble.

const newHome = () => mkdtempSync(join(tmpdir(), "log-"));

const SECRETS = [
  "sk-made-up-0123456789abcdef",
  "ghp_madeUpMadeUpMadeUp012345",
  "github_pat_11MADEUP0123456789_abcdefghij",
  "xoxb-1234567890-madeup",
  "eyJhbGciOi.eyJzdWIiOiIx.c2lnbmF0dXJl",
  "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6",
];

test("keys, tokens, passwords and addresses of people are blanked", () => {
  for (const secret of SECRETS)
    assert.ok(!blanked(`failed with ${secret}.`).includes(secret), secret);
  assert.equal(
    blanked("git fetch https://me:hunter2@host/r failed"),
    "git fetch https://…@host/r failed",
  );
  assert.equal(blanked("https://x/?key=abc123&a=1"), "https://x/?key=…&a=1");
  assert.equal(blanked("password: hunter2"), "password: …");
  assert.equal(blanked("mail ana@example.com"), "mail …");
  // A parser quotes what it was given, which may be someone's words.
  assert.equal(
    errorSaid(new SyntaxError(`Unexpected "we should fire Sam" in JSON`)),
    'SyntaxError: Unexpected "…" in JSON',
  );
});

test("a secret of this process's own settings is blanked wherever it is", (t) => {
  process.env["MADE_UP_API_KEY"] = "plainwords-secret";
  t.after(() => delete process.env["MADE_UP_API_KEY"]);
  assert.equal(blanked("x plainwords-secret y"), "x … y");
});

test("the lines of one card, one project and one time are read back", (t) => {
  const home = newHome();
  let at = new Date("2026-12-27T10:00:00Z");
  openLog({ home, now: () => at });
  t.after(closeLog);
  logEvent({ what: "kobble.started", why: "A start" });
  logEvent({ what: "card.paused", why: "Pause", project: "shop", card: 1 });
  at = new Date("2026-12-28T10:00:00Z");
  logEvent({ what: "card.paused", why: "Again", project: "portal", card: 2 });
  assert.equal(readLog(home).length, 3);
  assert.deepEqual(
    readLog(home, { project: "shop" }).map((line) => line.why),
    ["A start", "Pause"],
  );
  assert.equal(readLog(home, { card: 2 })[0]?.why, "Again");
  const late = logSaid({ since: "2026-12-28" }, home);
  assert.ok("lines" in late && late.lines.length === 1);
  assert.match(
    late.lines[0] ?? "",
    /^2026-12-28 10:00:00Z Card paused \(portal #2\): Again$/,
  );
  const day = logSaid({ until: "2026-12-27", card: "#1" }, home);
  assert.ok("lines" in day && day.lines.length === 1);
  assert.deepEqual(logSaid({ since: "yesterday" }, home), {
    problem: "A time is written as 2026-12-27, 2026-12-27T14:00 or 3h.",
  });
  assert.equal(
    momentOf("2h", new Date("2026-12-27T10:00:00Z")),
    "2026-12-27T08:00:00.000Z",
  );
});

test("`software-factory log` shows the lines", async (t) => {
  const home = newHome();
  const before = process.env["SOFTWARE_FACTORY_HOME"];
  process.env["SOFTWARE_FACTORY_HOME"] = home;
  openLog({ home });
  t.after(() => {
    process.env["SOFTWARE_FACTORY_HOME"] = before;
    closeLog();
  });
  logEvent({ what: "kobble.restarting", why: "A new version" });
  const out: string[] = [];
  assert.equal(
    await topCommand(["log", "--since", "1h"], home, (line) => out.push(line)),
    0,
  );
  assert.match(out.join("\n"), /Kobble is starting again: A new version/);
  const wrong: string[] = [];
  assert.equal(
    await topCommand(["log", "--card", "x"], home, (line) => wrong.push(line)),
    2,
  );
});

test("days older than a month go, and the oldest while all are too large", () => {
  const folder = newHome();
  const day = (name: string, bytes: number) => {
    writeFileSync(join(folder, `${name}.jsonl`), "x".repeat(bytes));
  };
  day("2026-10-01", 10);
  for (let i = 10; i < 17; i++) day(`2026-12-${String(i)}`, 9 * 1024 ** 2);
  tidyLog(folder, new Date("2026-12-27T00:00:00Z"));
  assert.deepEqual(
    readdirSync(folder).toSorted((a, b) => a.localeCompare(b)),
    [
      "2026-12-12.jsonl",
      "2026-12-13.jsonl",
      "2026-12-14.jsonl",
      "2026-12-15.jsonl",
      "2026-12-16.jsonl",
    ],
  );
});

test("a day that is full takes no more", (t) => {
  const home = newHome();
  const at = new Date("2026-12-27T10:00:00Z");
  openLog({ home, now: () => at });
  t.after(closeLog);
  mkdirSync(logFolderIn(home));
  const file = join(logFolderIn(home), "2026-12-27.jsonl");
  writeFileSync(file, "x".repeat(DAY_BYTES));
  logEvent({ what: "refused", why: "more" });
  assert.equal(readFileSync(file).length, DAY_BYTES);
});

test("a log that cannot be written never stops Kobble", (t) => {
  const errors = t.mock.method(process.stderr, "write", () => true);
  // A file where the log's folder should be: nothing can be written there.
  const home = join(newHome(), "home");
  writeFileSync(home, "a file");
  openLog({ home });
  t.after(closeLog);
  logEvent({ what: "refused", why: "one" });
  logEvent({ what: "refused", why: "two" });
  assert.equal(errors.mock.callCount(), 1, "said once");
  assert.ok(!existsSync(logFolderIn(home)));
});

test("a day of five builds is small and quick to write", (t) => {
  const home = newHome();
  openLog({ home });
  t.after(closeLog);
  const before = process.cpuUsage();
  // Far more than five builds: each has some 40 lines.
  for (let i = 0; i < 1000; i++)
    logEvent({
      what: "card.step-ended",
      why: "It went through",
      project: "a-project",
      card: 1234,
      step: "check-feature",
      outcome: "passed",
    });
  // Its own time, not what else the computer was doing.
  const { user, system } = process.cpuUsage(before);
  assert.ok(user + system < 5_000_000);
  const [file] = readdirSync(logFolderIn(home));
  const size = readFileSync(join(logFolderIn(home), file ?? "")).length;
  assert.ok(size < 250_000, `${String(size)} bytes for 1000 lines`);
});

test("the command takes a project by the name Kobble shows for it", async (t) => {
  const home = newHome();
  const before = process.env["SOFTWARE_FACTORY_HOME"];
  process.env["SOFTWARE_FACTORY_HOME"] = home;
  t.after(() => {
    closeLog();
    if (before === undefined) delete process.env["SOFTWARE_FACTORY_HOME"];
    else process.env["SOFTWARE_FACTORY_HOME"] = before;
  });
  writeFileSync(
    join(home, "projects.json"),
    JSON.stringify({
      projects: [
        { id: "acme", name: "Acme", folder: "/x/acme-app", color: "indigo" },
      ],
    }),
  );
  openLog({ home });
  logEvent({ what: "card.paused", why: "Pause", project: "acme-app" });
  for (const typed of ["Acme", "acme-app"]) {
    const out: string[] = [];
    await topCommand(["log", "--project", typed], home, (line) =>
      out.push(line),
    );
    assert.match(out.join("\n"), /Pause/, typed);
  }
});
