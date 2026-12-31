// A stop that asks nothing (builder/halt.ts): why, as a code the page words
// in the person's language, with the log behind "Show details".

import type { Told } from "./page-view.ts";

// What Mimic read out of the log (halt-told.ts): how it stands in a few words,
// what happened and what it means, what to do.
export type HaltTold = { headline: string; means: string } & Omit<Told, "gets">;

export type HaltView = {
  why:
    | "download"
    | "install"
    | "push"
    | "tests"
    | "timeout"
    | "cant"
    | "moved"
    | "error"
    | "start";
  // What stopped: the button that helps is this one's again.
  job: "merge" | "resolve" | "build" | "try";
  // The server that did not answer (download), when the log names it.
  server: string | null;
  // How often it was tried, and within how many minutes (download).
  tries: number;
  minutes: number;
  // What the programs said, lines kept; empty when there is nothing to show.
  detail: string;
  // None: nobody could read it, and the page says its fixed sentence.
  told?: HaltTold;
};

// A card whose merge or Resolve stopped that way, as the board says it.
export type Halted = {
  number: number;
  title: string;
  url: string;
  halt: HaltView;
  since?: string;
};
