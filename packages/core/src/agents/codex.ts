// Codex through its local app-server and the user's existing sign-in.

import type { Claude, RunOptions } from "./claude.ts";
import { commandProblem } from "./claude-command.ts";
import { logEvent } from "../log/log.ts";
import { CodexAppServer } from "./codex-app-server.ts";
import { CodexDoesNotRun, CodexOutOfReach } from "./codex-errors.ts";
import { runCodex, type ActiveCodex } from "./codex-run.ts";

export type CodexModel = {
  id: string;
  name: string;
  description: string;
  defaultEffort?: string;
  efforts: string[];
  recommended: boolean;
};

export type CodexStatus = { signedIn: boolean; account: string | null };

export class Codex implements Claude {
  private readonly threads = new Map<string, string>();
  private readonly active = new Map<string, ActiveCodex>();
  private readonly executable: string;

  constructor(executable = process.env.CODEX_PATH ?? "codex") {
    this.executable = executable;
  }

  async models(): Promise<CodexModel[]> {
    const response = await this.query("model/list", {
      includeHidden: false,
      limit: 100,
    });
    return modelsFrom(response.result?.data);
  }

  async status(): Promise<CodexStatus> {
    const response = await this.query("account/read", { refreshToken: false });
    // No account is nobody signed in. Not every account has an email.
    const account = response.result?.account as
      { email?: string } | null | undefined;
    return {
      signedIn: Boolean(account),
      account: typeof account?.email === "string" ? account.email : null,
    };
  }

  async problem(): Promise<string | null> {
    return await commandProblem(this.executable);
  }

  run(options: RunOptions) {
    return runCodex(this.executable, options, this.threads, this.active);
  }

  tell(session: string, message: string): boolean {
    const active = this.active.get(session);
    if (!active?.turnId) return false;
    void active.server
      .request("turn/steer", {
        threadId: active.threadId,
        expectedTurnId: active.turnId,
        input: [{ type: "text", text: message }],
      })
      .catch(() => undefined);
    return true;
  }

  interrupt(session: string, why: string): boolean {
    const active = this.active.get(session);
    if (!active?.turnId) return false;
    active.server.why = why;
    void active.server
      .request("turn/interrupt", {
        threadId: active.threadId,
        turnId: active.turnId,
      })
      .catch(() => undefined);
    return true;
  }

  stop(why: string): void {
    for (const active of this.active.values()) {
      active.server.why = why;
      active.server.close();
      active.server.saidEnded(null);
    }
    this.active.clear();
  }

  private async query(method: string, params: Record<string, unknown>) {
    try {
      const server = await CodexAppServer.start(this.executable);
      try {
        return await server.request(method, params);
      } finally {
        server.close();
      }
    } catch (error) {
      logFailedLook(method, error);
      throw error;
    }
  }
}

// Without what Codex printed or answered. A program that could not be started
// or stopped reading has its line already.
function logFailedLook(method: string, error: unknown): void {
  const ended = error instanceof CodexDoesNotRun;
  if (error instanceof CodexOutOfReach && !ended) return;
  logEvent({
    what: "agent.ended",
    why: ended
      ? `Codex does not run: it ended at the look at ${method}`
      : `Codex failed the look at ${method}`,
  });
}

function modelsFrom(value: unknown): CodexModel[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const model = entry as {
      id?: string;
      model?: string;
      displayName?: string;
      description?: string;
      defaultReasoningEffort?: string;
      supportedReasoningEfforts?: {
        reasoningEffort?: string;
        description?: string;
      }[];
      isDefault?: boolean;
    };
    const id = model.id ?? model.model;
    if (!id) return [];
    const descriptions = model.supportedReasoningEfforts ?? [];
    const effortNames = descriptions.flatMap((one) =>
      one.reasoningEffort ? [one.reasoningEffort] : [],
    );
    const description = model.description ?? descriptions[0]?.description ?? "";
    return [
      {
        id,
        name: model.displayName ?? id,
        description,
        ...(model.defaultReasoningEffort
          ? { defaultEffort: model.defaultReasoningEffort }
          : {}),
        efforts: effortNames,
        recommended: model.isDefault === true,
      },
    ];
  });
}
