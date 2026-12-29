// A stop that asks nothing (builder/halt.ts): why, as a code the page words
// in the person's language, with the log behind "Show details".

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
};

// A card whose merge or Resolve stopped that way, as the board says it.
export type Halted = {
  number: number;
  title: string;
  url: string;
  halt: HaltView;
};
