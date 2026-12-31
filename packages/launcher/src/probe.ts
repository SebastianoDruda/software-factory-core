// Small questions to the network: does an address answer, is a port taken.

import { connect } from "node:net";

export async function answers(url: string, timeoutMs = 1500): Promise<boolean> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(timeoutMs),
      redirect: "manual",
    });
    await response.body?.cancel();
    return response.status < 400;
  } catch {
    return false;
  }
}

// What knocking on a port brought: something accepted the connection, every
// address refused it, or it cannot be told (no answer in time, or another
// error), which is never the same as free. `why` says what each address did.
export type Knock = { said: "taken" | "free" | "unknown"; why: string };

// A development server may listen on only one of them, and "localhost" in a
// browser reaches either.
const LOOPBACK = ["127.0.0.1", "::1"];

// Errors that say nobody can be there: refused, or the computer has no such
// kind of address (no IPv6).
const NOBODY = new Set([
  "ECONNREFUSED",
  "EADDRNOTAVAIL",
  "EAFNOSUPPORT",
  "ENETUNREACH",
]);

// How long a start keeps knocking while it cannot be told.
const SURE_MS = 10_000;

export async function knock(
  port: number,
  { hosts = LOOPBACK, timeoutMs = 1000 } = {},
): Promise<Knock> {
  const all = await Promise.all(
    hosts.map((host) => knockOn(port, host, timeoutMs)),
  );
  const said = (["taken", "unknown", "free"] as const).find((one) =>
    all.some((knocked) => knocked.said === one),
  );
  return {
    said: said ?? "unknown",
    why: all.map((knocked) => knocked.why).join(", "),
  };
}

// Knocks again, on a new connection, until it can be told or the time is up. A
// free port refuses at once, so only a busy computer waits.
export async function knockUntilKnown(port: number): Promise<Knock> {
  const until = Date.now() + SURE_MS;
  let knocked = await knock(port);
  while (knocked.said === "unknown" && Date.now() < until) {
    await new Promise((done) => setTimeout(done, 200));
    knocked = await knock(port);
  }
  return knocked;
}

// True when something accepts connections on the port, whatever it is.
export async function portTaken(port: number): Promise<boolean> {
  return (await knock(port)).said === "taken";
}

async function knockOn(
  port: number,
  host: string,
  timeoutMs: number,
): Promise<Knock> {
  return await new Promise((resolve) => {
    const socket = connect({ port, host });
    const done = (said: Knock["said"], what: string) => {
      socket.destroy();
      resolve({ said, why: `${host} ${what}` });
    };
    socket.setTimeout(timeoutMs, () => {
      // A process that stood still (a busy computer, a program it waited for)
      // reaches its time limit before it hears the answer that came in
      // meanwhile: that answer is heard first.
      setImmediate(() => {
        done("unknown", `gave no answer within ${String(timeoutMs)} ms`);
      });
    });
    socket.once("connect", () => {
      done("taken", "accepted");
    });
    socket.once("error", (error: NodeJS.ErrnoException) => {
      const code = error.code ?? error.message;
      done(NOBODY.has(code) ? "free" : "unknown", `said ${code}`);
    });
  });
}
