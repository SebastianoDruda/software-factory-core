// Opens a built release in a real browser before it is published:
// node scripts/check-release.mjs <release folder>
//
// Everything else runs the page from its sources, where names stay as
// written; the build shortens them, and what breaks only then reaches
// nobody's screen until here (#1124). It starts the release's own server on a
// demo project and opens the main pages, a card with buttons, a sketch with
// controls, a prototype's frame and the microphone's worklet. A script error
// or a stopped card fails it, and it says which. No AI, no GitHub: nothing
// the page would change reaches the server.

import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { openChromium } from "../packages/server/src/kobble/chromium.ts";
import { checkPages } from "./check-release/pages.mjs";
import { writeExploration } from "./check-release/demo-board.mjs";

const here = resolve(import.meta.dirname, "..");
const release = resolve(process.argv[2] ?? "");
if (!process.argv[2])
  throw new Error("Usage: node scripts/check-release.mjs <release folder>");

const freePort = () =>
  new Promise((done, fail) => {
    const server = createServer();
    server.on("error", fail);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => done(port));
    });
  });

// A home of its own, and no AI: the check never reaches the owner's projects,
// and nothing it opens may start a session.
function ownEnv(temp) {
  const told = Object.entries(process.env).filter(
    ([name]) => !name.startsWith("SOFTWARE_FACTORY_"),
  );
  return {
    ...Object.fromEntries(told),
    SOFTWARE_FACTORY_HOME: join(temp, "home"),
    KOBBLE_TRIAL: "1",
    CLAUDE_PATH: join(temp, "no-claude"),
    CODEX_PATH: join(temp, "no-codex"),
  };
}

async function answers(url, server) {
  for (let tries = 0; tries < 120; tries++) {
    if (server.exitCode !== null) break;
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // Not yet.
    }
    await new Promise((done) => setTimeout(done, 500));
  }
  throw new Error("The release's server did not answer.");
}

const temp = mkdtempSync(join(tmpdir(), "release-check-"));
let server;
let browser;
try {
  const env = ownEnv(temp);
  const project = join(temp, "project");
  const made = spawnSync(
    process.execPath,
    [join(here, "scripts", "make-environment.ts"), project],
    { cwd: here, env, encoding: "utf8" },
  );
  if (made.status !== 0)
    throw new Error(`The demo project was not made:\n${made.stderr}`);
  writeExploration(project);
  const port = await freePort();
  server = spawn(
    process.execPath,
    [
      join(release, "bin", "software-factory.js"),
      project,
      "--port",
      String(port),
      "--no-open",
    ],
    { cwd: project, env, stdio: ["ignore", "ignore", "inherit"] },
  );
  const address = `http://127.0.0.1:${port}`;
  await answers(`${address}/api/state`, server);
  browser = await openChromium({
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
      "--autoplay-policy=no-user-gesture-required",
    ],
  });
  const problems = await checkPages({ browser, address, project });
  if (problems.length > 0) {
    process.stderr.write(
      `The built page does not work, so it is not published:\n${problems.map((one) => `- ${one}`).join("\n")}\n`,
    );
    process.exitCode = 1;
  } else process.stdout.write("The built page opens and works.\n");
} finally {
  await browser?.close();
  server?.kill();
  rmSync(temp, { recursive: true, force: true });
}
