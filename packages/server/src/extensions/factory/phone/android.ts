// The Android emulator: the computer's first virtual phone, started
// read-only (what one card left is gone for the next, and the owner's phone
// is never changed), its only way out the copy's own ports, with the app
// opened in Expo Go.

import { spawn, type ChildProcess } from "node:child_process";

import { stopTree } from "@software-factory/launcher";

import { androidPrograms, type Computer } from "./computer.ts";
import { EXPO_GO, type Looking, openApp, type Phone } from "./android-app.ts";
import {
  type App,
  command,
  type Command,
  type Device,
  pause,
  PhoneProblem,
  Stopped,
} from "./device.ts";
import { openOutDoor } from "./door.ts";

const CONSOLE_PORT = 5580;
const BOOT_MS = 4 * 60_000;

export type Android = Looking & {
  computer: Computer;
  run: Command;
  spawn: typeof spawn;
  // The emulator's own port on this computer.
  consolePort: number;
  // The start is no longer wanted: nothing of it stays on.
  cancelled: () => boolean;
};

const real = (computer: Computer): Android => ({
  computer,
  run: command,
  spawn,
  pollMs: 1_000,
  appMs: 90_000,
  awayMs: 10_000,
  quietMs: 45_000,
  menuMs: 8_000,
  consolePort: CONSOLE_PORT,
  cancelled: () => false,
});

export async function startAndroid(
  computer: Computer,
  app: App,
  window: boolean,
  using: Partial<Android> = {},
): Promise<Device> {
  const on = { ...real(computer), ...using };
  const { adb, emulator } = androidPrograms(on.computer);
  const phone = (args: string[], limit?: number) =>
    on.run(adb, ["-s", `emulator-${String(on.consolePort)}`, ...args], limit);
  // Only the daemon this start woke is put to sleep again.
  const woke = (await on.run(adb, ["start-server"])).output.includes(
    "daemon started",
  );
  // What a Kobble that was killed left running on this port.
  await phone(["emu", "kill"], 15_000);
  const avd = (await on.run(emulator, ["-list-avds"])).output
    .split("\n")
    .map((line) => line.trim())
    .find((line) => /^[\w.-]+$/.test(line));
  if (!avd) throw new PhoneProblem("other", "There is no virtual phone.");
  const door = await openOutDoor(new Set(app.ports));
  if (on.cancelled()) {
    door.close();
    throw new Stopped();
  }
  const running = emulatorOf(on, emulator, avd, door.port, window);
  let over = false;
  const close = async () => {
    if (over) return;
    over = true;
    await phone(["emu", "kill"], 15_000);
    await running.stop();
    door.close();
    if (woke) await on.run(adb, ["kill-server"], 15_000);
  };
  const menu = { shut: false };
  // While it starts, also a start no longer wanted stops it.
  let starting = true;
  const stopped = () => over || (starting && on.cancelled());
  const device: Device = {
    platform: "android",
    id: avd,
    open: () => openApp({ phone, app, looking: on, stopped, menu }),
    onClosed: (then) => {
      void running.closed.then(then);
    },
    close,
  };
  try {
    await booted(on, phone, running, stopped);
    const go = await phone(["shell", "pm", "list", "packages", EXPO_GO]);
    if (!go.output.includes(`package:${EXPO_GO}`))
      throw new PhoneProblem("expo-go", "Expo Go is not installed on it.");
    await device.open();
    starting = false;
    return device;
  } catch (error) {
    await close();
    throw error;
  }
}

type Running = {
  closed: Promise<void>;
  ended: () => boolean;
  // What it said last, for why it did not start.
  said: () => string;
  // Waits for it to end, and ends it with all it started when it does not.
  stop: () => Promise<void>;
};

function emulatorOf(
  on: Android,
  emulator: string,
  avd: string,
  door: number,
  window: boolean,
): Running {
  const child = on.spawn(
    emulator,
    [
      ...["-avd", avd, "-read-only", "-port", String(on.consolePort)],
      ...["-no-snapshot-save", "-no-boot-anim", "-no-audio"],
      ...["-http-proxy", `http://127.0.0.1:${String(door)}`],
      ...(window ? [] : ["-no-window"]),
    ],
    { stdio: ["ignore", "pipe", "pipe"], windowsHide: true },
  );
  let over = false;
  const closed = new Promise<void>((done) => {
    const end = () => {
      over = true;
      done();
    };
    child.once("exit", end);
    child.once("error", end);
  });
  const kill = () => {
    if (child.pid !== undefined) stopTree(child.pid);
  };
  process.once("exit", kill);
  return {
    closed,
    ended: () => over,
    said: tailOf(child),
    stop: async () => {
      process.removeListener("exit", kill);
      const gone = await Promise.race([
        closed.then(() => true),
        pause(30_000).then(() => false),
      ]);
      if (!gone) kill();
    },
  };
}

function tailOf(child: ChildProcess): () => string {
  let text = "";
  for (const stream of [child.stdout, child.stderr])
    stream?.on("data", (chunk: Buffer) => {
      text = (text + chunk.toString()).slice(-600);
    });
  return () => text.trim();
}

async function booted(
  on: Android,
  phone: Phone,
  running: Running,
  stopped: () => boolean,
): Promise<void> {
  const until = Date.now() + BOOT_MS;
  while (Date.now() < until && !running.ended()) {
    if (stopped()) throw new Stopped();
    const ready = await phone(
      ["shell", "getprop", "sys.boot_completed"],
      30_000,
    );
    if (ready.output.trim() === "1") return;
    await pause(on.pollMs);
  }
  throw new PhoneProblem(
    "no-boot",
    running.said() || "It did not finish starting.",
  );
}
