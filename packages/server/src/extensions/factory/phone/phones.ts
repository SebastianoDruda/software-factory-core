// The simulators of this computer: what is there, whether one can be used
// now, and starting one in its turn. What a start said is remembered, so the
// Factory page's warning goes once a simulator really starts.

import { join } from "node:path";

import { kobbleHome } from "@software-factory/core";

import { claimed } from "../builder/job-claims.ts";
import { startAndroid } from "./android.ts";
import {
  type Computer,
  type Missing,
  missingFor,
  type Platform,
  possibleOn,
  thisComputer,
} from "./computer.ts";
import { type App, type Device, PhoneProblem } from "./device.ts";
import { startIos } from "./ios.ts";
import { availableMemory, NEEDED } from "./memory.ts";
import { takeTurn, type Turn } from "./turn.ts";
import { keep, keepVerdict, readKept, type Why } from "./verdict.ts";

export type PlatformState = {
  platform: Platform;
  state: "ready" | "missing" | "broken" | "unchecked" | "checking";
  missing: Missing[];
  why?: Why;
  detail?: string;
};

export type PhoneStatus = {
  platforms: PlatformState[];
  dismissed: boolean;
};

export type Session = {
  device: Device;
  // False once it was closed, or a person took the phone.
  alive: () => boolean;
  close: () => Promise<void>;
};

export type OpenAsked = {
  platform: Platform;
  app: App;
  person: boolean;
  window?: boolean;
  onWait?: () => void;
  // The turn is its own now, and the phone is starting.
  onStart?: () => void;
  cancelled?: () => boolean;
};

export type PhonesOptions = {
  folder?: string;
  computer?: Computer;
  memory?: () => number;
  start?: (
    platform: Platform,
    app: App,
    window: boolean,
    cancelled: () => boolean,
  ) => Promise<Device>;
  pollMs?: number;
};

export class Phones {
  private readonly folder: string;
  private readonly computer: Computer;
  private readonly options: PhonesOptions;
  private readonly open_ = new Set<Session>();
  private readonly checking = new Set<Platform>();
  private readonly starts = new Set<Promise<unknown>>();
  private stopping = false;

  constructor(options: PhonesOptions = {}) {
    this.options = options;
    this.folder = options.folder ?? join(kobbleHome(), "phone");
    this.computer = options.computer ?? thisComputer();
  }

  status(): PhoneStatus {
    const kept = readKept(this.folder);
    const platforms = possibleOn(this.computer.platform).map(
      (platform): PlatformState => {
        const missing = missingFor(platform, this.computer);
        if (this.checking.has(platform))
          return { platform, state: "checking", missing };
        if (missing.length > 0) return { platform, state: "missing", missing };
        const verdict = kept[platform];
        if (!verdict) return { platform, state: "unchecked", missing };
        if (verdict.ok) return { platform, state: "ready", missing };
        const { why, detail } = verdict;
        return { platform, state: "broken", missing, why, detail };
      },
    );
    return { platforms, dismissed: kept.dismissed === true };
  }

  // The simulator an agent may be given; why none, when none may. While one
  // is on, what it takes is what the next one gets.
  usable(): { platform: Platform } | { why: "setup" | "memory" } {
    const found = this.status().platforms.find(
      (one) => one.missing.length === 0 && one.state !== "broken",
    );
    if (!found) return { why: "setup" };
    const on = claimed(join(this.folder, "turn"));
    return on || this.hasRoom(found.platform)
      ? { platform: found.platform }
      : { why: "memory" };
  }

  // Whether there is memory enough for it now.
  hasRoom(platform: Platform): boolean {
    return (this.options.memory ?? availableMemory)() >= NEEDED[platform];
  }

  dismiss(): void {
    keep(this.folder, { dismissed: true });
  }

  // The app on a simulator, once its turn comes; null when given up, also
  // while it starts. An agent's start gives way to a person, and waits again.
  open(asked: OpenAsked): Promise<Session | null> {
    const opening = this.inTurn(asked);
    this.starts.add(opening);
    const done = () => this.starts.delete(opening);
    void opening.then(done, done);
    return opening;
  }

  private async inTurn(asked: OpenAsked): Promise<Session | null> {
    const { platform, app, person, window = false } = asked;
    const over = () => this.stopping || asked.cancelled?.() === true;
    while (!over()) {
      const turn = await takeTurn({
        folder: this.folder,
        person,
        ...(asked.onWait ? { onWait: asked.onWait } : {}),
        cancelled: over,
        ...(this.options.pollMs ? { pollMs: this.options.pollMs } : {}),
      });
      if (!turn) return null;
      asked.onStart?.();
      const unwanted = () => over() || turn.wanted();
      let device: Device;
      try {
        device = await this.start(platform, app, window, unwanted);
      } catch (error) {
        turn.release();
        if (unwanted()) continue;
        this.keepWhat(platform, error);
        throw error;
      }
      if (unwanted()) {
        await device.close().finally(turn.release);
        continue;
      }
      keepVerdict(this.folder, platform, { ok: true });
      return this.session(device, turn);
    }
    return null;
  }

  // An app that does not open says nothing against the phone.
  private keepWhat(platform: Platform, error: unknown): void {
    const why = error instanceof PhoneProblem ? error.why : "other";
    const detail = error instanceof Error ? error.message : String(error);
    keepVerdict(
      this.folder,
      platform,
      why.startsWith("app-") ? { ok: true } : { ok: false, why, detail },
    );
  }

  // A real start, then closed again: does it work? A person asked, so it
  // goes first when `person`.
  async check(platform: Platform, person = true): Promise<void> {
    if (this.checking.has(platform)) return;
    if (missingFor(platform, this.computer).length > 0) return;
    this.checking.add(platform);
    try {
      // No ports: only the phone is started, with no app to wait for.
      const app = { port: 9, ports: [] };
      const session = await this.open({ platform, app, person });
      await session?.close();
    } catch {
      // What went wrong is kept with the verdict.
    } finally {
      this.checking.delete(platform);
    }
  }

  // Kobble stops: what starts is given up, what is on is closed.
  async closeAll(): Promise<void> {
    this.stopping = true;
    await Promise.allSettled([...this.starts]);
    await Promise.all([...this.open_].map((one) => one.close()));
    this.stopping = false;
  }

  private async start(
    platform: Platform,
    app: App,
    window: boolean,
    cancelled: () => boolean,
  ): Promise<Device> {
    if (this.options.start)
      return this.options.start(platform, app, window, cancelled);
    return platform === "ios"
      ? startIos(app, window, { cancelled })
      : startAndroid(this.computer, app, window, { cancelled });
  }

  private session(device: Device, turn: Turn): Session {
    let over = false;
    const close = async () => {
      if (over) return;
      over = true;
      clearInterval(watch);
      this.open_.delete(session);
      try {
        await device.close();
      } finally {
        turn.release();
      }
    };
    const watch = setInterval(() => {
      if (turn.wanted()) void close();
    }, this.options.pollMs ?? 1_000);
    watch.unref();
    const session: Session = { device, alive: () => !over, close };
    this.open_.add(session);
    device.onClosed(() => void close());
    return session;
  }
}

// Every part of this Kobble shares one.
let shared: Phones | null = null;
export const thisComputersPhones = (): Phones => (shared ??= new Phones());
