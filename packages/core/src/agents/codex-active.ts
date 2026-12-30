// A conversation with Codex under way, from before anything of it is started,
// so a Stop pressed at any moment is kept and carried out as soon as it can.

import type { CodexAppServer } from "./codex-app-server.ts";
import type { ClaudeResult } from "./events.ts";

// How long Codex has to stop by itself before it is closed, as at the time
// limit (codex-run.ts).
const STOP_GRACE_MS = 3_000;

const STOPPED = "Codex turn interrupted.";

export class ActiveCodex {
  threadId = "";
  turnId: string | null = null;
  // Codex confirmed that it is at work on the question.
  began = false;
  // Why it is to stop; null: it was not asked to.
  why: string | null = null;
  // Closed: nothing more is started for it.
  closed = false;
  // The Codex running for it now.
  private server: CodexAppServer | null = null;
  private closing: NodeJS.Timeout | undefined;

  private readonly remember: (threadId: string) => void;

  // `remember` notes the conversation for later, once Codex is at work on it:
  // one that never began cannot be gone on with.
  constructor(remember: (threadId: string) => void) {
    this.remember = remember;
  }

  confirm(): void {
    if (this.began) return;
    this.began = true;
    this.remember(this.threadId);
  }

  // Between the steps of the start: after a Stop the next one is not taken.
  goOn(): void {
    if (this.why !== null) throw new Error(STOPPED);
  }

  // The turn's result, saying so when a Stop kept Codex from ever working on
  // the question. A step that failed once it was to stop is the Stop.
  result(result: ClaudeResult): ClaudeResult {
    return this.why === null || this.began
      ? result
      : { ...result, error: STOPPED, unbegun: true };
  }

  // Each Codex started for it, so it can be closed while it still starts.
  hold(server: CodexAppServer): void {
    this.server = server;
    if (this.why !== null) server.why = this.why;
    if (this.closed) server.close();
  }

  stop(why: string): void {
    if (this.why !== null) return;
    this.why = why;
    if (this.server) this.server.why = why;
    this.interrupt();
    this.closing = setTimeout(() => {
      // For the log, which says why this Codex ended.
      if (this.server)
        this.server.why = `${why}; Codex did not stop by itself, so Kobble closed it`;
      this.close();
    }, STOP_GRACE_MS);
    this.closing.unref();
  }

  // Sends the Stop, once Codex gave the turn's number. Said again when the
  // turn has started: Codex may refuse it before that.
  interrupt(): void {
    if (this.why === null || !this.turnId) return;
    void this.server
      ?.request("turn/interrupt", {
        threadId: this.threadId,
        turnId: this.turnId,
      })
      .catch(() => undefined);
  }

  steer(words: string): void {
    void this.server
      ?.request("turn/steer", {
        threadId: this.threadId,
        expectedTurnId: this.turnId,
        input: [{ type: "text", text: words }],
      })
      .catch(() => undefined);
  }

  // Kobble is closing: at once, with its line in the log now.
  end(why: string): void {
    this.why ??= why;
    if (this.server) this.server.why = why;
    this.close();
    this.server?.saidEnded(null);
  }

  // The turn is over: nothing left to close.
  done(): void {
    clearTimeout(this.closing);
  }

  private close(): void {
    this.closed = true;
    this.server?.close();
  }
}
