// What a factory's start and stop do with its parts, its server and its
// agents (start.ts).

import type { Server } from "node:http";

import { errorSaid, logEvent, sessionsSwept } from "@software-factory/core";

import type { Session } from "../session.ts";

// The ids of the parts running now.
export function runningPartsOf(session: Session): string[] {
  try {
    return session
      .launcherOrRefuse()
      .state()
      .filter((part) => part.light === "running")
      .map((part) => part.id);
  } catch {
    return [];
  }
}

// Starts the parts that ran before the factory started again.
export function resumeParts(session: Session, ids: string[]): void {
  for (const id of ids)
    void session
      .launcherOrRefuse()
      .start(id)
      .catch((error: unknown) => {
        logEvent({
          what: "passed-over",
          why: `A part that ran before the restart did not start: ${errorSaid(error)}`,
          step: id,
        });
      });
}

// Null once the server listens, or why it cannot.
export function listening(server: Server): Promise<string | null> {
  return new Promise((resolve) => {
    server.once("listening", () => {
      resolve(null);
    });
    server.once("error", (error) => {
      resolve(error.message);
    });
  });
}

// Stops what the factory started and lets go of the port.
export function stopper(
  session: Session,
  runners: { stop?: (why: string) => void }[],
  server: Server,
  forget: () => void,
): (why: string) => Promise<void> {
  return async (why) => {
    forget();
    await session.plugged.closing();
    // Claude Code goes even when something else would not stop cleanly: a
    // kobold left running would outlive the factory.
    try {
      session.close();
    } finally {
      for (const runner of runners) runner.stop?.(why);
    }
    // And what the agents left running, before Kobble ends.
    await sessionsSwept();
    server.closeAllConnections();
    await new Promise<void>((resolve) => {
      server.close(() => {
        resolve();
      });
    });
  };
}
