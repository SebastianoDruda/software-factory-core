// The `signals` plug, offered by Signals: the signals there are, and new
// ones reported (a mission's findings, the feedback board's posts). Used by
// Personas, the feedback board, the Factory's page and the shared memory.

import type { Interview, KobbleSignal } from "@software-factory/core";

// A signal as it is reported: its id and its "already" check come when it
// is kept.
export type NewSignal = Omit<KobbleSignal, "id" | "already">;

export type OpenTicket = {
  // G-2.
  id: string;
  title: string;
  about: string;
  signals: string[];
};

export type SignalsPlug = {
  // Every signal, in the order of their ids.
  all: () => KobbleSignal[];
  get: (id: string) => KobbleSignal | null;
  // New signals, kept in this order, each through the "already" check; as
  // kept.
  report: (signals: NewSignal[]) => KobbleSignal[];
  // A signal changed (the persona it is from), as kept.
  change: (signal: KobbleSignal) => KobbleSignal;
  // What waits for a person: the open tickets and the signals on none.
  waiting: () => number;
  // Sieve's open tickets.
  tickets: () => OpenTicket[];
  // A new report of what a ticket is about, kept on it at once: it does not
  // wait to be sorted. Null when that ticket is not there.
  addToTicket: (ticket: string, signal: NewSignal) => KobbleSignal | null;
  // Every interview kept, with its words.
  interviews: () => Interview[];
};
