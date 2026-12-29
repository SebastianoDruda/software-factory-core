// Another version of Codex may know other settings, and ignores what it does
// not know without a word: an agent would then run with less held back. So
// before a run, Codex is started once strictly (an unknown setting is an
// error) with that run's settings, in an empty home of its own, so that
// nothing of the person's own settings is judged. Once for each shape of
// settings while Kobble runs.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { RunOptions } from "./claude.ts";
import { CodexAppServer, CodexOutOfReach } from "./codex-app-server.ts";
import { type CodexLimits, PROFILE } from "./codex-limits.ts";

const known = new Set<string>();

// The names of the settings and what they are set to, not this run's paths.
const shapeOf = (executable: string, { config }: CodexLimits) =>
  JSON.stringify([
    executable,
    config.features,
    config.agents,
    config.web_search,
    Boolean(config.permissions),
    Boolean(config.shell_environment_policy),
  ]);

const UNKNOWN =
  "This Codex does not know a setting Kobble needs to keep its protections, so nothing is started: update Codex.";

export async function checkSettings(
  executable: string,
  options: RunOptions,
  limits: CodexLimits,
): Promise<void> {
  const shape = shapeOf(executable, limits);
  if (known.has(shape)) return;
  const home = mkdtempSync(join(tmpdir(), "codex-check-"));
  let server: CodexAppServer | undefined;
  try {
    server = await CodexAppServer.start(
      executable,
      {
        ...options,
        mcp: undefined,
        alsoMcp: undefined,
        env: { ...options.env, CODEX_HOME: home },
      },
      { strict: true },
    );
    await server.request("thread/start", {
      cwd: options.cwd,
      approvalPolicy: "never",
      config: limits.config,
      ...(limits.profile ? { permissions: PROFILE } : {}),
    });
    known.add(shape);
  } catch (error) {
    if (error instanceof CodexOutOfReach) throw error;
    throw new Error(
      `${UNKNOWN} (${error instanceof Error ? error.message : String(error)})`,
      { cause: error },
    );
  } finally {
    server?.close();
    rmSync(home, { recursive: true, force: true });
  }
}
