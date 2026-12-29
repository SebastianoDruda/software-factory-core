// A real `software-factory`, started on a made-up project with a home folder
// of its own: what the log tests kill and start again.

import { type ChildProcess, spawn } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  writeFileSync,
} from "node:fs";
import { once } from "node:events";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  clearDeadSessions,
  logFolderIn,
  SESSION_MARK,
} from "@software-factory/core";

import { until } from "./waiting.ts";

const COMMAND = fileURLToPath(
  new URL("../bin/software-factory.ts", import.meta.url),
);

export function aProject(): string {
  const folder = mkdtempSync(join(tmpdir(), "log-project-"));
  mkdirSync(join(folder, "factory", "settings"), { recursive: true });
  writeFileSync(
    join(folder, "factory", "factory.json"),
    JSON.stringify({ name: "Co", about: "A test.", products: [] }),
  );
  return folder;
}

const freePort = () =>
  new Promise<number>((resolve) => {
    const server = createServer().listen(0, "127.0.0.1", () => {
      const address = server.address();
      server.close(() => {
        resolve(typeof address === "object" && address ? address.port : 0);
      });
    });
  });

export type Kobble = {
  child: ChildProcess;
  // Everything it wrote to its output so far.
  said: () => string;
  // The process the supervisor runs Kobble in.
  worker: () => number;
  ended: Promise<void>;
};

export async function startKobble(
  home: string,
  project: string,
  options: string[] = ["--headless"],
  env: Record<string, string> = {},
): Promise<Kobble> {
  const child = spawn(
    process.execPath,
    [
      "--experimental-strip-types",
      "--disable-warning=ExperimentalWarning",
      COMMAND,
      project,
      "--port",
      String(await freePort()),
      ...options,
    ],
    {
      env: { ...process.env, ...env, SOFTWARE_FACTORY_HOME: home },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  let said = "";
  for (const stream of [child.stdout, child.stderr])
    stream.on("data", (chunk: Buffer) => {
      said += chunk.toString();
    });
  const ended = new Promise<void>((resolve) => {
    child.on("close", () => {
      resolve();
    });
  });
  await until(() => /Keep this window open/.test(said));
  const alive = join(logFolderIn(home), "alive");
  const worker = () =>
    Number(
      readFileSync(join(alive, readdirSync(alive).at(-1) ?? "none"), "utf8"),
    );
  return { child, said: () => said, worker, ended };
}

// One Kobble killed for good (kill -9), then one started and stopped.
export async function killedKobble(home: string): Promise<void> {
  const project = aProject();
  const first = await startKobble(home, project);
  process.kill(first.worker(), "SIGKILL");
  await first.ended;
  const second = await startKobble(home, project);
  second.child.kill("SIGTERM");
  await second.ended;
}

// A program left behind by the session of a Kobble that no longer runs.
export async function leftBehind(): Promise<void> {
  const space =
    process.platform === "linux"
      ? /\d+/.exec(readlinkSync("/proc/self/ns/pid"))?.[0]
      : "0";
  const script = "console.log('up'); setInterval(() => {}, 1000)";
  const left = spawn(process.execPath, ["-e", script], {
    env: { ...process.env, [SESSION_MARK]: `${space ?? ""}.999999999.0.a` },
    stdio: ["ignore", "pipe", "ignore"],
  });
  // Not the "spawn" event: that can come before Linux shows the new program's
  // settings, and the sweep would find no mark on it.
  await once(left.stdout, "data");
  await clearDeadSessions();
}
