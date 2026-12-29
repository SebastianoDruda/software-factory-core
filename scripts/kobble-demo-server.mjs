// Kobble's server as a product of Kobble's own factory (packages/server's
// product.json): this copy's server on a fresh demo project (Kobble's
// own environment, made from examples/acme next to the repository),
// on port 4300 (or PORT: a working copy's own, so copies checked at the
// same time never share one), where the page's dev server sends its /api
// requests. With KOBBLE_STAND_IN_BOARD set (the stand-in packages/server's
// product.json declares, switched on only for the feature check) its board
// also has cards paused for each reason
// (kobble-demo-board.ts). Its own address serves the page built as in a
// release, so what only breaks in the built page shows when a copy is tried.
// Each step is said on the error output as it begins, so a slow one can be
// told from the others.

import { spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { markDemo } from "./demo-case/demo.ts";
import { carryOver } from "./demo-case/github-named.ts";
import { deleteInBackground } from "./demo-case/old-demo.ts";
import { pretendEnv } from "./demo-case/pretend.ts";

const repo = dirname(dirname(fileURLToPath(import.meta.url)));
const folder = `${repo}-demo-server`;
// The second demo project (seedDemo).
const portal = `${repo}-demo-server-portal`;
const say = (step) => process.stderr.write(`${step}\n`);

// A GitHub project named the old way moves to Needs setup. Not for the
// factory's own check of a card, which never reads the owner's settings.
if (!process.env.FACTORY_CHECK_FIXTURE) carryOver(repo);

const home = process.env.SOFTWARE_FACTORY_HOME ?? `${repo}-demo-home`;
process.env.SOFTWARE_FACTORY_HOME = home;
// The demo only tries Kobble: its feedback board is made up, on this
// computer, so nothing sent there reaches the real one.
process.env.KOBBLE_TRIAL = "1";

const fixture = process.env.FACTORY_CHECK_FIXTURE;
const marker = join(home, ".check-fixture");
const preserve =
  fixture &&
  existsSync(marker) &&
  existsSync(join(home, "projects.json")) &&
  readFileSync(marker, "utf8") === fixture;
// The demo is made afresh at each start, so what was written into it by hand is
// gone: write it between the seeding and the server. Only a check's restart
// (FACTORY_CHECK_FIXTURE) keeps it, so a change to the seeding scripts shows
// there only once they are run on the demo project by hand.
if (!preserve) {
  seedDemo();
  if (fixture) writeFileSync(marker, fixture);
}

function seedDemo() {
  // The demo project is Kobble's own environment (examples/acme made a project
  // next to the repository, so the example stays untouched).
  say("Making the demo project (Acme).");
  const made = spawnSync(
    process.execPath,
    [
      "--experimental-strip-types",
      "--disable-warning=ExperimentalWarning",
      join(repo, "scripts", "make-environment.ts"),
      folder,
    ],
    { cwd: repo, stdio: "inherit" },
  );
  if (made.status !== 0) process.exit(made.status ?? 1);

  // Kobble serves several projects, so the demo has three: Acme (the one it
  // opens), a second made-up project with a board of its own, and one that is
  // stopped, a folder with no factory yet. Its list lives in a home folder of
  // the demo's own: the owner's list of projects is never touched.
  const notes = `${repo}-demo-server-notes`;
  say("Making the second demo project (Portal).");
  const portalMade = spawnSync(
    process.execPath,
    [
      "--experimental-strip-types",
      "--disable-warning=ExperimentalWarning",
      join(repo, "scripts", "make-environment.ts"),
      portal,
    ],
    { cwd: repo, stdio: "inherit" },
  );
  if (portalMade.status !== 0) process.exit(portalMade.status ?? 1);
  const company = join(portal, "factory", "factory.json");
  const renamed = {
    ...JSON.parse(readFileSync(company, "utf8")),
    name: "Portal",
  };
  writeFileSync(company, `${JSON.stringify(renamed, null, 2)}\n`);
  mkdirSync(notes, { recursive: true });
  mkdirSync(home, { recursive: true });
  writeFileSync(
    join(home, "projects.json"),
    `${JSON.stringify(
      {
        projects: [
          { id: "acme", name: "Acme", folder, color: "indigo" },
          { id: "portal", name: "Portal", folder: portal, color: "emerald" },
          {
            id: "notes",
            name: "Notes",
            folder: notes,
            color: "amber",
            stopped: true,
          },
        ],
      },
      null,
      2,
    )}\n`,
  );

  if (process.env.KOBBLE_STAND_IN_BOARD) {
    say("Filling the demo's board.");
    const seeded = spawnSync(
      process.execPath,
      [
        "--experimental-strip-types",
        "--disable-warning=ExperimentalWarning",
        join(repo, "scripts", "kobble-demo-board.ts"),
        folder,
      ],
      { cwd: repo, stdio: "inherit" },
    );
    if (seeded.status !== 0) process.exit(seeded.status ?? 1);
  }
}

// Where this demo answers, so `npm run demo:case` can have a new card shown
// at once.
markDemo(folder, {
  url: `http://127.0.0.1:${process.env.PORT ?? "4300"}/`,
  project: "acme",
  home,
});

// The page, built afresh at each start (the server keeps what it read, so an
// older build goes first) and put in place whole once it is done: until then
// the server has no page. The dev server's page (packages/dashboard) is there
// at once.
function buildPage() {
  const dashboard = join(repo, "packages", "dashboard");
  const dist = join(dashboard, "dist");
  // A tree without the page (a test's copy of the scripts) has none to build.
  if (!existsSync(join(dashboard, "vite.config.ts"))) return null;
  say("Building the page, while the server starts.");
  const building = join(dashboard, "node_modules", ".page-build");
  rmSync(dist, { recursive: true, force: true });
  const build = spawn(
    process.execPath,
    [
      join(repo, "node_modules", "vite", "bin", "vite.js"),
      "build",
      "--outDir",
      building,
      "--emptyOutDir",
      "--logLevel",
      "warn",
    ],
    { cwd: dashboard, stdio: "inherit" },
  );
  build.on("exit", (code) => {
    if (code === 0) {
      renameSync(building, dist);
      say("The page is built.");
    } else if (code !== null) {
      say(`The page could not be built (exit ${String(code)}).`);
    }
  });
  return build;
}

const page = buildPage();
say("Starting the server.");
const server = spawn(
  process.execPath,
  [
    "--experimental-strip-types",
    "--disable-warning=ExperimentalWarning",
    join(repo, "packages", "server", "bin", "software-factory.ts"),
    folder,
    "--port",
    process.env.PORT ?? "4300",
    "--no-open",
  ],
  {
    cwd: repo,
    stdio: "inherit",
    // The failures `npm run demo:case` pretends.
    env: { ...process.env, ...pretendEnv(folder) },
  },
);
// The demos of earlier starts, deleted while the server comes up: no start
// waits for them.
const deleting = deleteInBackground([folder, portal]);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => {
    page?.kill(signal);
    deleting?.kill(signal);
    server.kill(signal);
  });
server.on("exit", (code) => {
  deleting?.kill("SIGTERM");
  process.exit(code ?? 0);
});
