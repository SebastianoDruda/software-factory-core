import { openLog, readLog } from "@software-factory/core";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { defineExtension } from "@software-factory/core";
import { GIT } from "@software-factory/knowledge-base";

import { PAGE_HEADER } from "../src/app/presser.ts";
import type { AtWork, ExtensionModule } from "../src/plugs/extension.ts";
import { aHome, aProject, hub } from "./hub-helpers.ts";
import { untilAnswer } from "./waiting.ts";

// Two projects in one Kobble: an update in one never cuts off work in the
// other, and Kobble starts again only for a new version. The hub, the
// projects' factories, their folders and git are real; Claude, the version
// on disk and the end of the process are pretend.

type Updates = {
  updating: boolean;
  restartWaits: { project: string; cards: number[] }[] | null;
};

const git = (folder: string, ...args: string[]) =>
  execFileSync(GIT, ["-C", folder, ...args], { stdio: "pipe" });

// The project as a clone of its own origin, so its updates have somewhere
// to look.
function withOrigin(name: string): string {
  const folder = aProject(name, []);
  writeFileSync(
    join(folder, "factory", "factory.json"),
    JSON.stringify({ name, extensions: ["signals", "probe"] }),
  );
  const origin = mkdtempSync(join(tmpdir(), "restart-origin-"));
  git(origin, "init", "--bare", "--initial-branch=main");
  git(folder, "init", "--initial-branch=main");
  git(folder, "config", "user.email", "test@example.com");
  git(folder, "config", "user.name", "Test");
  git(folder, "add", "-A");
  git(folder, "commit", "-m", "start");
  git(folder, "remote", "add", "origin", origin);
  git(folder, "push", "--quiet", "origin", "main");
  return folder;
}

// An extension whose work each project's test switches: the cards it is on,
// and a kobold's turn started through the factory's Claude.
function probe(work: Map<string, AtWork>): ExtensionModule {
  return {
    extension: defineExtension({
      id: "probe",
      name: "Probe",
      about: "Work to wait for.",
      core: true,
    }),
    serve: (host) => ({
      atWork: () => work.get(host.project) ?? null,
      routes: {
        "POST /api/probe/talk": () => {
          void host.claude.run({
            cwd: host.project,
            prompt: "Hello",
            readOnly: true,
            onActivity: () => {},
          });
        },
      },
    }),
  };
}

async function twoProjects(onDisk: () => string | null) {
  const home = aHome();
  const shop = withOrigin("shop");
  const portal = withOrigin("portal");
  const work = new Map<string, AtWork>();
  let answer = () => {};
  const claude = {
    run: () =>
      new Promise<{ ok: boolean; text: string }>((resolve) => {
        answer = () => {
          resolve({ ok: true, text: "" });
        };
      }),
  };
  const restarted: Record<string, string[]>[] = [];
  const started = await hub({
    home,
    open: shop,
    factory: { claude, extensions: [probe(work)] },
    standIns: { onDisk },
    restart: (resume) => {
      restarted.push(resume);
      return Promise.resolve();
    },
    restartWaitMs: 5,
  });
  const post = (path: string, body: unknown = {}) =>
    fetch(`${started.address}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", [PAGE_HEADER]: "1" },
      body: JSON.stringify(body),
    });
  const added = (await (
    await post("/api/projects/add", { folder: portal })
  ).json()) as { id: string };
  const ids = { shop: started.opening?.id ?? "", portal: added.id };
  const updates = async (id: string) =>
    (await (
      await fetch(`${started.address}/api/updates?project=${id}`)
    ).json()) as Updates;
  const update = (id: string) =>
    post(`/api/updates/update?project=${id}`).catch(() => undefined);
  return {
    home,
    folders: { shop, portal },
    ids,
    work,
    post,
    updates,
    update,
    restarted,
    answer: () => {
      answer();
    },
    stop: () => started.stop("The test is done"),
  };
}

for (const [updated, busy] of [
  ["shop", "portal"],
  ["portal", "shop"],
] as const)
  test(`an update of ${updated} waits for the cards of ${busy}, then restarts once`, async () => {
    const kobble = await twoProjects(() => "99.0.0");
    openLog({ home: kobble.home });
    kobble.work.set(kobble.folders[busy], { cards: [12] });
    const updating = kobble.update(kobble.ids[updated]);
    for (const id of [kobble.ids.shop, kobble.ids.portal]) {
      await untilAnswer(
        async () => (await kobble.updates(id)).restartWaits !== null,
      );
      assert.deepEqual((await kobble.updates(id)).restartWaits, [
        { project: busy, cards: [12] },
      ]);
    }
    assert.equal(kobble.restarted.length, 0);
    kobble.work.clear();
    await updating;
    assert.equal(kobble.restarted.length, 1);
    assert.ok(
      readLog(kobble.home).some(
        (line) =>
          line.what === "update.installed" &&
          line.why.includes(`the update of ${updated} found 99.0.0`),
      ),
    );
    await kobble.stop();
  });

test("a talk with a kobold in the other project keeps the restart waiting", async () => {
  const kobble = await twoProjects(() => "99.0.0");
  const said = await kobble.post(
    `/api/probe/talk?project=${kobble.ids.portal}`,
  );
  assert.equal(said.status, 200, await said.text());
  const updating = kobble.update(kobble.ids.shop);
  await untilAnswer(
    async () => (await kobble.updates(kobble.ids.shop)).restartWaits !== null,
  );
  assert.equal(kobble.restarted.length, 0);
  kobble.answer();
  await updating;
  assert.equal(kobble.restarted.length, 1);
  await kobble.stop();
});

test("another project pins a newer Kobble, the one that runs stays: no restart", async () => {
  const kobble = await twoProjects(() => null);
  writeFileSync(
    join(kobble.folders.portal, "package.json"),
    JSON.stringify({
      devDependencies: {
        "software-factory": "github:example/factory#release-99.0.0",
      },
    }),
  );
  await kobble.update(kobble.ids.portal);
  assert.equal(kobble.restarted.length, 0);
  assert.equal((await kobble.updates(kobble.ids.portal)).restartWaits, null);
  await kobble.stop();
});

test("a person's stop while a restart waits stops at once", async () => {
  const kobble = await twoProjects(() => "99.0.0");
  kobble.work.set(kobble.folders.portal, { cards: [12] });
  void kobble.update(kobble.ids.shop);
  await untilAnswer(
    async () => (await kobble.updates(kobble.ids.shop)).restartWaits !== null,
  );
  await kobble.stop();
  assert.equal(kobble.restarted.length, 0);
});
