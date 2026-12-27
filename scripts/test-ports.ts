// The ports the tests listen on. Test files run side by side, each in a
// process of its own, and two full runs may go on at once, so a process
// holds its ports before it uses them: it listens on one port of the block,
// which no other process can then do, until it ends.
//
// Blocks are a hundred ports, below the range the system hands out by itself
// (from 32768), so no other program is given one of them by chance.

import { writeFileSync } from "node:fs";
import { createServer, type Server } from "node:net";
import { join } from "node:path";

// The port of a block that marks it as held. No test listens on it.
const HOLD = 60;

const listening = (port: number) =>
  new Promise<Server | null>((done) => {
    const server = createServer();
    server.once("error", () => {
      done(null);
    });
    server.listen(port, "127.0.0.1", () => {
      done(server);
    });
  });

async function isFree(port: number): Promise<boolean> {
  const server = await listening(port);
  if (!server) return false;
  await new Promise((done) => server.close(done));
  return true;
}

// Holds the block from `first`, when no other process does and the ports
// named are free.
async function hold(first: number, used: number[]): Promise<boolean> {
  const held = await listening(first + HOLD);
  if (!held) return false;
  const answers = await Promise.all(used.map(isFree));
  if (answers.every(Boolean)) {
    held.unref();
    return true;
  }
  held.close();
  return false;
}

// The ports within a block of its own that a test names beforehand.
const NAMED = [0, 1, 2, 10, 50, 70, 71, 72, 98, 99];

// The first port of a block between 10000 and 19999 that is this process's,
// looked for from a place of its own so that processes rarely meet.
async function ownBlock(): Promise<number> {
  for (let tried = 0; tried < 100; tried += 1) {
    const first = 10_000 + ((process.pid + tried) % 100) * 100;
    const used = NAMED.map((offset) => first + offset);
    if (await hold(first, used)) return first;
  }
  throw new Error("No free block of ports between 10000 and 19999.");
}

let named: Promise<number> | undefined;

// The first port of this process's block for tests whose server needs its
// port named beforehand.
export function ownPorts(): Promise<number> {
  named ??= ownBlock();
  return named;
}

let spare: number[] = [];

// A port nothing listens on, never given out twice and to no other process.
export async function freePort(): Promise<number> {
  for (;;) {
    const port = spare.shift();
    if (port === undefined) {
      const first = await ownBlock();
      spare = Array.from({ length: HOLD }, (_, offset) => first + offset);
    } else if (await isFree(port)) return port;
  }
}

// The copy places (builder/copy-env.ts) and their ports: place 1 starts at
// port 20000, each place has a hundred. The tests take theirs from place 25
// up, since a factory on this computer gives its copies the lowest ones.
const FIRST_PLACE = 25;
// Every test file running holds one share of them, four at once per run. The
// shares are small, so that many test processes find places: this leaves 24
// sets, for several cards' full runs side by side (with 8 each, 12 sets ran
// out).
const PLACES_EACH = 4;
const LAST_PLACE = 120;
export const portOf = (place: number) => 20_000 + (place - 1) * 100;

// How long a test process waits for places, and how often it looks. The wait
// is before its tests, so it counts against no test's time limit.
const WAIT_MS = 90_000;
const LOOK_EVERY_MS = 500;

type Waiting = {
  // Whether the set from this place is this process's now.
  take?: (first: number, mine: number[]) => Promise<boolean>;
  waitMs?: number;
  everyMs?: number;
};

const takeSet = (first: number, mine: number[]) =>
  hold(
    portOf(first),
    mine.flatMap((place) => [portOf(place) + 98, portOf(place) + 99]),
  );

// The first set of places that is free; none when every one is held.
async function freeSet(
  take: NonNullable<Waiting["take"]>,
): Promise<number[] | null> {
  for (
    let first = FIRST_PLACE;
    first + PLACES_EACH - 1 <= LAST_PLACE;
    first += PLACES_EACH
  ) {
    const mine = Array.from({ length: PLACES_EACH }, (_, more) => first + more);
    if (await take(first, mine)) return mine;
  }
  return null;
}

// Gives this process a few places of its own in its places folder: every
// other place is marked as held there. When other runs hold every set, it
// waits for one of their test files to end.
export async function holdPlaces(
  folder: string,
  { take = takeSet, waitMs = WAIT_MS, everyMs = LOOK_EVERY_MS }: Waiting = {},
): Promise<void> {
  const until = performance.now() + waitMs;
  let mine = await freeSet(take);
  while (!mine && performance.now() < until) {
    await new Promise((again) => setTimeout(again, everyMs));
    mine = await freeSet(take);
  }
  if (!mine) throw new Error("No free copy places for this test process.");
  for (let place = 1; place <= LAST_PLACE; place += 1)
    if (!mine.includes(place))
      writeFileSync(join(folder, String(place)), folder);
}
