// The browser server running now, numbered from the first, and a new one
// when a call passed its limit (#842) or when it is found ended (#1554).
// What a call is told about it is said here too.

import { logEvent } from "@software-factory/core";

import { codeOf, type Failure, usualWords } from "./mcp-failed.ts";

export const CALL_LIMIT_MS = 2 * 60_000;
// How long to ask a server whether it is still there, and to wait for the
// exit code of one that is not.
const PROBE_MS = 2_000;
const EXIT_MS = 1_000;

export function browserLimitNote(limitMs: number = CALL_LIMIT_MS): string {
  return `One browser call may take ${seconds(limitMs)} at most: past that the browser is restarted and the open page is lost. Split longer work into several calls.`;
}

function seconds(ms: number): string {
  return `${String(Math.ceil(ms / 1000))} seconds`;
}

// One browser server: `close` asks it to end, `kill` ends it and what it
// started, answering or not. `ended`: its exit code, once it has one.
export type Running = {
  url: string;
  close: () => void;
  kill: () => void;
  ended?: () => Promise<number | null>;
};

// Why Kobble restarted the browser: a call passed the limit, or the server
// was found ended.
type Restarted = "silent" | "ended";

// What a call waiting when the browser was restarted is told. `ownLimitMs`:
// given for the call that passed the limit itself.
function restartedWords(
  why: Restarted,
  { sent }: Failure,
  ownLimitMs?: number,
): string {
  const happened = sent
    ? "Your action may already have happened. Open the page again and check before you repeat it"
    : "Your action did not happen. Open the page again and try it";
  if (ownLimitMs !== undefined)
    return `The browser stopped answering (no answer within ${seconds(ownLimitMs)}), so Kobble restarted it. ${happened}; what was on it is lost. ${browserLimitNote(ownLimitMs)}`;
  const because =
    why === "silent"
      ? "the browser stopped answering another call"
      : "the browser had ended";
  return `Kobble restarted the browser, because ${because}. ${happened}; what was on it is lost.`;
}

// A server that refuses a connection has ended; one that is only slow is left
// alone, and its page stays open.
async function gone(url: string): Promise<boolean> {
  try {
    await fetch(url, { signal: AbortSignal.timeout(PROBE_MS) });
    return false;
  } catch (error) {
    // Not passed over: the error is the answer.
    return codeOf(error) === "ECONNREFUSED";
  }
}

async function exitOf(server: Running): Promise<number | null> {
  let timer: NodeJS.Timeout | undefined;
  const late = new Promise<null>((done) => {
    timer = setTimeout(done, EXIT_MS, null);
  });
  try {
    return await Promise.race([server.ended?.() ?? late, late]);
  } finally {
    clearTimeout(timer);
  }
}

// Every call still waiting ends, told why.
function giveUp(calls: Set<AbortController>, why?: Restarted): void {
  for (const call of calls) call.abort({ why, own: false });
  calls.clear();
}

// The server running now, and the calls waiting for it.
function serverKept(start: () => Promise<Running>) {
  let number = 0;
  let server: Promise<Running> | null = null;
  let closed = false;
  const calls = new Set<AbortController>();
  // Why each number's server was replaced by the next.
  const replaced: Restarted[] = [];
  const current = async () => {
    if (closed) throw new Error("The browser is closed.");
    const at = number;
    server ??= start().catch((error: unknown) => {
      // The next call tries again.
      server = null;
      throw error;
    });
    return { server: await server, number: at };
  };
  const restart = (of: number, why: Restarted, log: string, exit?: number) => {
    if (of !== number || closed) return;
    replaced[number] = why;
    number += 1;
    const old = server;
    server = null;
    logEvent({
      what: "browser.restarted",
      why: log,
      ...(exit === undefined ? {} : { exit }),
    });
    giveUp(calls, why);
    void old?.then((one) => {
      one.kill();
    });
    current().catch(() => {
      // Said to the next call, which tries again.
    });
  };
  return {
    current,
    restart,
    calls,
    replaced,
    number: () => number,
    // The server of that number, unless it has been replaced or never began.
    running: (of: number) =>
      of === number && !closed
        ? (server?.catch(() => {
            // Never started, so nothing to restart: said to its call.
            return null;
          }) ?? null)
        : null,
    close: () => {
      closed = true;
      giveUp(calls);
      server?.then(
        (one) => {
          one.close();
        },
        () => {
          // It never started.
        },
      );
    },
  };
}

export function restartable(start: () => Promise<Running>) {
  const kept = serverKept(start);
  const { calls, replaced, restart } = kept;
  // The words for a call to the server of that number that got no answer.
  // Restarts the server first when it has ended.
  const failed = async (of: number, failure: Failure) => {
    const one = await kept.running(of);
    if (one && (await gone(one.url)))
      restart(
        of,
        "ended",
        `its server had ended; a call failed (${failure.reason})`,
        (await exitOf(one)) ?? undefined,
      );
    const why = replaced[of];
    return why ? restartedWords(why, failure) : usualWords(failure);
  };
  return {
    current: kept.current,
    number: kept.number,
    close: kept.close,
    failed,
    // What makes one call end at the limit, and restart the server.
    limited(of: number, limitMs: number) {
      const call = new AbortController();
      calls.add(call);
      if (of !== kept.number()) call.abort({ why: replaced[of], own: false });
      const timer = setTimeout(() => {
        call.abort({ why: "silent", own: true });
        restart(of, "silent", `no answer within ${seconds(limitMs)}`);
      }, limitMs);
      return {
        signal: call.signal,
        failed: async (failure: Failure) => {
          const ended = call.signal.reason as
            { why: Restarted; own: boolean } | undefined;
          if (!ended) return failed(of, failure);
          const ownLimit = ended.own ? limitMs : undefined;
          return restartedWords(ended.why, failure, ownLimit);
        },
        over: () => {
          clearTimeout(timer);
          calls.delete(call);
        },
      };
    },
  };
}
