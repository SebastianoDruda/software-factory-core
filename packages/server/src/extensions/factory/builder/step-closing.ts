// The one end of every step, however it ended (passed, failed, paused, broken
// off): what is still tied to the card's copy is stopped, the card's history
// says what, and no agent session starts on the step any more.

import {
  logEvent,
  stopSessionsIn,
  takeDeadLeftovers,
  takeSessionLeftovers,
  whereOf,
} from "@software-factory/core";

import { passedOver } from "../../../log/passed-over.ts";
import type { BuildRun } from "./build-runs.ts";
import { isSweptLine, stopLeftovers, takeSwept } from "./leftovers.ts";
import type { LineTools } from "./line-tools.ts";
import type { BuildCopy } from "./turn.ts";

export type Closing = {
  // The card's copy, noted when the job looks it up.
  at: LineTools["at"];
  // The job's activity lines, the last one kept for the history.
  onActivity: (line: string) => void;
  // The agent's turns, refused on a step that has ended.
  agent: (agent: LineTools["agent"]) => LineTools["agent"];
  // Stops what the step left, and writes it into the card's run.
  close: () => Promise<void>;
};

export function closing(
  at: LineTools["at"],
  card: number,
  record: BuildRun | null,
  onActivity: (line: string) => void,
): Closing {
  let copy: BuildCopy | null = null;
  return {
    onActivity: (line) => {
      if (!isSweptLine(line)) record?.heard(line);
      onActivity(line);
    },
    agent: (agent) => onOpenStep(record, card, agent),
    at: {
      ...at,
      build: async () => (copy = await at.build()),
    },
    // A job that never looked its copy up started nothing in it.
    close: async () => {
      if (copy) await closeStep(copy.path, card, record);
    },
  };
}

async function closeStep(
  copy: string,
  card: number,
  record: BuildRun | null,
): Promise<void> {
  // A sweep that fails never changes how the step ended.
  await (async () => {
    const sessions = await stopSessionsIn(copy);
    await stopLeftovers(copy);
    const swept = takeSwept(copy);
    const programs = [
      ...sessions,
      ...takeSessionLeftovers(copy),
      ...(swept?.programs ?? []),
    ];
    const before = takeDeadLeftovers(copy);
    if (programs.length === 0 && before.length === 0) return;
    logEvent({
      what: "agent.leftovers",
      why: `Still running when a step of the card ended: ${[...new Set([...programs, ...before])].join(", ")}`,
      ...whereOf(copy),
      card,
    });
    record?.stopped({
      programs,
      session: sessions.length > 0,
      changes: swept?.changes ?? false,
      ...(before.length > 0 ? { before } : {}),
    });
  })().catch(passedOver("A step's leftovers could not be stopped", { card }));
}

// An agent's turn only on a step that is on: one that ended (and was not begun
// again, by a retry or a person's Resume) gets no new session.
export function onOpenStep(
  record: BuildRun | null,
  card: number,
  agent: LineTools["agent"],
): LineTools["agent"] {
  if (!record) return agent;
  return (...turn) => {
    if (record.stepOpen()) return agent(...turn);
    const why = "No agent session starts on a step that has ended";
    logEvent({ what: "refused", why, card });
    return Promise.reject(new Error(why));
  };
}
