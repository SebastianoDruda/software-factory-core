import { execFile } from "node:child_process";
import { promisify } from "node:util";

import {
  AGENTS,
  claudeCommand,
  CodexOutOfReach,
  type Claude,
  type Codex,
} from "@software-factory/core";

const exec = promisify(execFile);

export async function aiModelCatalog(
  codex?: Claude & Partial<Pick<Codex, "models" | "status">>,
) {
  const [claudeSignedIn, codexStatus, codexModels] = await Promise.all([
    claudeSignIn(),
    look(codex?.status?.()),
    look(codex?.models?.()),
  ]);
  // Why nothing can be asked of Codex; none: it answers, or nobody knows.
  const problem = codexStatus.problem ?? codexModels.problem;
  return {
    agents: AGENTS,
    providers: [
      {
        id: "claude" as const,
        name: "Claude Code",
        signedIn: claudeSignedIn,
        models: [
          {
            id: "opus",
            name: "Opus",
            description: "Most careful",
            recommended: false,
          },
          {
            id: "sonnet",
            name: "Sonnet",
            description: "Fast and capable",
            recommended: true,
          },
          {
            id: "haiku",
            name: "Haiku",
            description: "Fastest for small tasks",
            recommended: false,
          },
        ],
      },
      {
        id: "codex" as const,
        name: "Codex",
        signedIn: codexStatus.answer?.signedIn ?? null,
        ...(problem ? { problem } : {}),
        models: (codexModels.answer ?? []).map(
          ({ id, name, description, recommended }) => ({
            id,
            name,
            description,
            recommended,
          }),
        ),
      },
    ],
  };
}

// What Codex answered; a failure is never taken for an answer.
async function look<T>(
  asked?: Promise<T>,
): Promise<{ answer?: T; problem?: "missing" | "broken" }> {
  try {
    return { answer: await asked };
  } catch (error) {
    // The core has written the log's line (codex.ts).
    if (!(error instanceof CodexOutOfReach)) return {};
    return { problem: error.missing ? "missing" : "broken" };
  }
}

async function claudeSignIn(): Promise<boolean | null> {
  try {
    const { stdout } = await exec(claudeCommand(), [
      "auth",
      "status",
      "--json",
    ]);
    const status = JSON.parse(stdout) as { loggedIn?: unknown };
    return status.loggedIn === true;
  } catch {
    return null;
  }
}
