import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { after, test } from "node:test";

import {
  deleteInBackground,
  deleteOld,
  oldOnes,
} from "../../../scripts/demo-case/old-demo.ts";

// The demo of an earlier start is moved aside and deleted afterwards, so a
// start never waits for the deletion (card #1192).

const parent = mkdtempSync(join(tmpdir(), "old-demo-"));
after(() => {
  rmSync(parent, { recursive: true, force: true });
});

const repo = join(import.meta.dirname, "..", "..", "..");
const demo = join(parent, "a-demo-server");
const make = () =>
  execFileSync(
    process.execPath,
    [
      "--experimental-strip-types",
      "--disable-warning=ExperimentalWarning",
      join(repo, "scripts", "make-environment.ts"),
      demo,
    ],
    { cwd: repo, stdio: "ignore" },
  );

test("making the demo again moves the old one aside, and deleting it happens apart", async () => {
  make();
  const left = [`${demo}-factory-copies`, `${demo}-prototypes`];
  for (const folder of left) mkdirSync(folder, { recursive: true });
  writeFileSync(join(demo, "earlier"), "");
  for (const folder of left) writeFileSync(join(folder, "earlier"), "");

  make();

  // The new demo is ready, and everything of the old one is still there:
  // nothing was waited for.
  assert.ok(existsSync(join(demo, "factory", "factory.json")));
  assert.ok(!existsSync(join(demo, "earlier")));
  const aside = oldOnes(demo);
  assert.equal(aside.length, 3);
  for (const folder of aside)
    assert.match(basename(folder), /^a-demo-server.*-old-\d+$/);
  assert.equal(aside.filter((f) => existsSync(join(f, "earlier"))).length, 3);

  const deleting = deleteInBackground([demo]);
  assert.ok(deleting);
  await new Promise((done) => deleting.on("exit", done));
  assert.deepEqual(oldOnes(demo), []);
  assert.ok(existsSync(demo));
  assert.equal(deleteInBackground([demo]), null);
});

test("only what was moved aside from this demo is found", () => {
  const home = join(parent, "found");
  const names = [
    "a-demo",
    "a-demo-old-1",
    "a-demo-factory-copies-old-2",
    "a-demo-prototypes-old-3",
    "a-demo-factory-copies",
    "a-demo-server-old-4",
    "a-demo-older",
    "b-demo-old-5",
  ];
  for (const name of names) mkdirSync(join(home, name), { recursive: true });
  assert.equal(readdirSync(home).length, names.length);
  const found = oldOnes(join(home, "a-demo")).map((f) => basename(f));
  assert.deepEqual(
    new Set(found),
    new Set([
      "a-demo-factory-copies-old-2",
      "a-demo-old-1",
      "a-demo-prototypes-old-3",
    ]),
  );
});

test("a deletion that is slow or fails says so, naming the folder, and holds up no other", async () => {
  const said: string[] = [];
  const gone: string[] = [];
  let finish = () => {};
  const deleting = deleteOld(["/x/slow-old-1", "/x/locked-old-2", "/x/ok"], {
    slowMs: 5,
    log: (line) => said.push(line),
    remove: async (folder) => {
      if (folder.includes("locked"))
        throw Object.assign(new Error("no"), { code: "EACCES" });
      if (folder.includes("slow"))
        await new Promise<void>((done) => (finish = done));
      gone.push(folder);
    },
  });
  await new Promise((done) => setTimeout(done, 40));
  assert.deepEqual(gone, ["/x/ok"]);
  assert.equal(said.length, 2);
  assert.match(said[0] ?? "", /Could not delete .* locked-old-2 \(EACCES\)/);
  assert.match(said[1] ?? "", /Still deleting .* slow-old-1 after/);
  assert.doesNotMatch(said.join(), /\/x\//);
  finish();
  await deleting;
});
