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

// An error of Kobble itself, cleaned of everything that is not Kobble's
// (own-errors.ts).
export type CaughtError = {
  // The same error and place give the same key, whatever the version.
  key: string;
  // What stopped working, in plain words.
  title: string;
  error: string;
  // The Kobble it happened in, and the page it was on.
  version: string;
  page: string | null;
  times: number;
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
  // An error of Kobble itself: counted on the signal that holds it, or a
  // new signal (the first time, or when it comes back after a fix). False
  // when too many new ones came in and it was left out. Not there on the
  // records' side of the plug alone (signals/offer.ts).
  caught?: (error: CaughtError) => Promise<boolean>;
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
