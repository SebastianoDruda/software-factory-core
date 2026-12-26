// The app in Expo Go on the Android emulator: closed, opened on the copy, and
// looked at until it is really there. "Open" is said only then: not for the
// phone's home screen or Expo Go's error page. It is tried twice.

import {
  type App,
  appAddress,
  type Command,
  pause,
  PhoneProblem,
  Stopped,
} from "./device.ts";

export const EXPO_GO = "host.exp.exponent";

export type Phone = (args: string[], limit?: number) => ReturnType<Command>;

export type Looking = {
  pollMs: number;
  // How long one try may take to show the app.
  appMs: number;
  // The home screen (or anything else) in front this long is not the app.
  awayMs: number;
  // Shown this long without a word from the app's code, it counts as there.
  quietMs: number;
  // How long the developer menu is waited for, on a phone that had none yet.
  menuMs: number;
};

export type Opening = {
  phone: Phone;
  app: App;
  looking: Looking;
  // The phone was closed, or is no longer wanted.
  stopped: () => boolean;
  // Kept for the phone's life: its developer menu comes only once.
  menu: { shut: boolean };
};

type Failed = { why: "app-error" | "app-home" | "app-loading"; says: string };

const goOn = ({ stopped }: Opening) => {
  if (stopped()) throw new Stopped();
};

export async function openApp(on: Opening): Promise<void> {
  const { phone, app } = on;
  for (const port of app.ports) {
    const both = `tcp:${String(port)}`;
    await phone(["reverse", both, both]);
  }
  for (let attempt = 1; ; attempt++) {
    goOn(on);
    await startExpoGo(on);
    // Only a real start of the phone is asked for: there is no app to see.
    if (app.ports.length === 0) return;
    const failed = await watch(on);
    if (!failed) return;
    if (attempt === 2) throw new PhoneProblem(failed.why, failed.says);
  }
}

// Android still clears away the app it was told to stop: a start in that
// moment is cleared away with it, and the phone is left on its home screen.
async function startExpoGo(on: Opening): Promise<void> {
  const { phone, app, looking } = on;
  await phone(["shell", "am", "force-stop", EXPO_GO]);
  const until = Date.now() + looking.awayMs;
  while (Date.now() < until) {
    goOn(on);
    const left = await phone(["shell", "dumpsys", "activity", "activities"]);
    if (!left.output.includes(EXPO_GO)) break;
    await pause(looking.pollMs);
  }
  // So what it logs next is this start's.
  await phone(["logcat", "-c"]);
  const opened = await phone([
    ...["shell", "am", "start", "-a", "android.intent.action.VIEW"],
    ...["-d", appAddress(app), EXPO_GO],
  ]);
  if (!opened.ok || opened.output.includes("Error:"))
    throw new PhoneProblem("other", opened.output.trim().slice(-300));
}

const RESUMED = /ResumedActivity[=:].*? ([\w.]+)\/([\w.$]+)/;
const CONTINUE = /text="Continue"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/;
const ERROR_PAGE = /Something went wrong|runtime not ready/;

// The developer menu, open: after "Continue" it stays until "back".
const menuOpen = (screen: string) =>
  screen.includes('text="Go home"') && screen.includes('text="Reload"');

async function frontOf(phone: Phone): Promise<string> {
  const shown = await phone(["shell", "dumpsys", "activity", "activities"]);
  const found = RESUMED.exec(shown.output);
  return found ? `${found[1] ?? ""}/${found[2] ?? ""}` : "";
}

async function screenOf(phone: Phone): Promise<string> {
  await phone(["shell", "rm", "-f", "/sdcard/ui.xml"]);
  await phone(["shell", "uiautomator", "dump", "/sdcard/ui.xml"]);
  return (await phone(["shell", "cat", "/sdcard/ui.xml"])).output;
}

// What Expo Go's error page says, for the person who reads why.
function errorSaid(screen: string): string {
  const texts = [...screen.matchAll(/ text="([^"]+)"/g)].map((m) => m[1]);
  return texts.join(" ").slice(0, 300) || "Something went wrong.";
}

// The app's code has started: React Native logs it.
async function codeRuns(phone: Phone): Promise<boolean> {
  const logged = await phone(["logcat", "-d", "-s", "ReactNativeJS:I"]);
  return logged.output.includes('Running "main"');
}

// Shuts the developer menu when it is seen; whether it was.
async function shutMenu(on: Opening, screen: string): Promise<boolean> {
  const { phone, menu } = on;
  const found = screen.includes("developer menu") && CONTINUE.exec(screen);
  if (found) {
    const [left = 0, top = 0, right = 0, bottom = 0] = found
      .slice(1)
      .map(Number);
    const at = [(left + right) / 2, (top + bottom) / 2].map((n) =>
      String(Math.round(n)),
    );
    await phone(["shell", "input", "tap", ...at]);
  } else if (menuOpen(screen)) {
    await phone(["shell", "input", "keyevent", "4"]);
  } else return false;
  menu.shut = true;
  return true;
}

// Since when the app is seen, and since when something else is in front.
type Seen = { began: number; there: number | null; away: number | null };

const failedAs = (why: Failed["why"], says: string): Failed => ({ why, says });

// One look at the phone: there, failed, or not yet.
async function look(on: Opening, seen: Seen): Promise<Failed | "app" | null> {
  const { phone, looking } = on;
  const front = await frontOf(phone);
  if (!front.startsWith(`${EXPO_GO}/`)) {
    seen.away ??= Date.now();
    return Date.now() - seen.away >= looking.awayMs
      ? failedAs("app-home", "The phone shows its home screen.")
      : null;
  }
  seen.away = null;
  const screen = await screenOf(phone);
  if (front.includes("ErrorActivity") || ERROR_PAGE.test(screen))
    return failedAs("app-error", errorSaid(screen));
  return (await shutMenu(on, screen)) ? null : lookAtApp(on, seen);
}

// Expo Go is in front, with neither its error page nor its menu.
async function lookAtApp(on: Opening, seen: Seen): Promise<"app" | null> {
  const { phone, looking, menu } = on;
  const quiet = Date.now() - seen.began >= looking.quietMs;
  if (quiet || (await codeRuns(phone))) seen.there ??= Date.now();
  // A fresh phone shows its menu a moment after the app.
  const settle = menu.shut ? looking.pollMs : looking.menuMs;
  const there = seen.there !== null && Date.now() - seen.there >= settle;
  return there ? "app" : null;
}

// Looks until the app is there; what the phone shows when it is not.
async function watch(on: Opening): Promise<Failed | null> {
  const seen: Seen = { began: Date.now(), there: null, away: null };
  while (Date.now() - seen.began < on.looking.appMs) {
    goOn(on);
    const found = await look(on, seen);
    if (found) return found === "app" ? null : found;
    await pause(on.looking.pollMs);
  }
  return failedAs("app-loading", "The phone is still loading the app.");
}
