// A made-up emulator and adb, with what the phone shows one look at a time.

import { spawn } from "node:child_process";

import type { Ran } from "../src/extensions/factory/phone/device.ts";

export type Shows = "app" | "menu" | "tools" | "home" | "error" | "loading";

export const QUICK = {
  pollMs: 1,
  appMs: 80,
  awayMs: 20,
  quietMs: 1_000,
  menuMs: 5,
};

const XML: Record<Shows, string> = {
  app: 'text="Notes"',
  menu: 'text="This is the developer menu." text="Continue" bounds="[0,10][100,30]"',
  tools: 'text="Reload" text="Go home"',
  home: 'text="Play Store"',
  error: 'text="Something went wrong." text="View error log"',
  loading: 'text="Loading…"',
};

const front = (shows: Shows) => {
  if (shows === "home") return "com.android.launcher3/.Launcher";
  const activity = shows === "error" ? "ErrorActivity" : "ExperienceActivity";
  return `host.exp.exponent/.experience.${activity}`;
};

// The screen: each open shows the next of `shows`, the last one from then on;
// a menu gives way to what follows when it is tapped or left.
class Screen {
  opens = 0;
  lingering = 0;
  private at = 0;
  private on = false;
  private readonly shows: Shows[];

  constructor(shows: Shows[]) {
    this.shows = shows;
  }

  now(): Shows {
    return this.shows[Math.min(this.at, this.shows.length - 1)] ?? "app";
  }

  // What adb answers to what was asked, over this screen.
  say(said: string): string {
    if (said.includes("am start")) this.opened();
    if (said.includes("force-stop")) this.on = false;
    if (/input tap|keyevent/.test(said)) this.at++;
    if (said.includes("cat /sdcard")) return XML[this.now()];
    if (said.includes("logcat -d"))
      return this.now() === "loading" ? "" : 'Running "main"';
    if (said.includes("dumpsys")) return this.activities();
    return "";
  }

  private opened(): void {
    if (this.opens > 0 && !["menu", "tools"].includes(this.now())) this.at++;
    this.opens++;
    this.on = true;
  }

  private activities(): string {
    if (this.on) return `topResumedActivity: {1 u0 ${front(this.now())} t8}`;
    return this.lingering-- > 0 ? "host.exp.exponent closing" : "";
  }
}

const KNOWN: [string, string][] = [
  ["start-server", "* daemon started successfully"],
  ["-list-avds", "INFO | something\nPhone_1\n"],
  ["getprop", "1\n"],
];

export function madeUpPhone(expoGo: boolean, shows: Shows[] = ["app"]) {
  const asked: string[] = [];
  const spawned: string[][] = [];
  const screen = new Screen(shows);
  const run = (_file: string, args: string[]): Promise<Ran> => {
    const said = args.join(" ");
    asked.push(said);
    const known = KNOWN.find(([word]) => said.includes(word))?.[1];
    const packages = expoGo ? "package:host.exp.exponent" : "";
    const output =
      known ?? (said.includes("pm list") ? packages : screen.say(said));
    return Promise.resolve({ ok: true, output });
  };
  // A program that lives until it is killed, as the emulator does.
  const emulator = ((_file: string, args: string[]) => {
    spawned.push(args);
    return spawn(process.execPath, ["-e", "setTimeout(() => {}, 300)"]);
  }) as unknown as typeof spawn;
  return {
    asked,
    spawned,
    opens: () => screen.opens,
    lingers: (looks: number) => {
      screen.lingering = looks;
    },
    using: { run, spawn: emulator },
  };
}
