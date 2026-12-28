// The factory's hooks in a Codex session: the one that refuses commands
// (codex-command-guard.ts) and the one that holds a picture back
// (picture-hold.ts). Codex runs only hooks it was told to trust: the factory
// trusts its own, for this session alone, and no other. Without the trust a
// hook would be skipped in silence, so a run without its guard does not
// start; without the picture's it works on, and its activity says so.

import { join } from "node:path";

import { kobbleHome } from "../projects/home.ts";

import type { RunOptions } from "./claude.ts";
import { hookCommand, pictureHook } from "./claude-settings.ts";
import type { CodexAppServer } from "./codex-app-server.ts";
import type { GuardRules } from "./codex-refusals.ts";
import { instructionsFile } from "./instructions-file.ts";
import { accessOf, refusedCommandRules } from "./rights.ts";

export type Hook = { matcher: string; command: string; timeout: number };

export function guardHook(options: RunOptions): Hook | null {
  if (!accessOf(options).shell && !accessOf(options).reads) return null;
  const rules: GuardRules = {
    commands: refusedCommandRules(options),
    waits: !options.shell,
  };
  return {
    matcher: "^Bash$",
    command: hookCommand("codex-command-guard", [
      // Where no agent writes: it cannot loosen its own rules.
      instructionsFile(JSON.stringify(rules), join(kobbleHome(), "shells")),
    ]),
    timeout: 30,
  };
}

export function hooksOf(options: RunOptions): Hook[] {
  const picture = pictureHook(options);
  return [
    guardHook(options),
    picture ? { matcher: "^view_image$", ...picture } : null,
  ].filter((hook) => hook !== null);
}

type Listed = {
  hooks?: {
    key: string;
    command?: string;
    source: string;
    currentHash: string;
  }[];
}[];

// The settings a thread is started with so that the hooks run.
export async function hookTrust(
  server: CodexAppServer,
  options: RunOptions,
): Promise<Record<string, unknown>> {
  const wanted = hooksOf(options);
  if (wanted.length === 0) return {};
  const response = await server
    .request("hooks/list", { cwds: [options.cwd] })
    .catch(() => undefined);
  const listed = (response?.result?.data as Listed | undefined)
    ?.flatMap((one) => one.hooks ?? [])
    .filter((one) => one.source === "sessionFlags");
  const state: Record<string, unknown> = {};
  for (const { matcher, command } of wanted) {
    const hook = listed?.find((one) => one.command === command);
    if (hook) state[hook.key] = { trusted_hash: hook.currentHash };
    else if (matcher === "^view_image$")
      options.onActivity(
        "This Codex cannot hold a picture until it is saved: update Codex",
      );
    else
      throw new Error(
        "This Codex cannot run the check that refuses commands, so nothing is started: update Codex.",
      );
  }
  return Object.keys(state).length > 0 ? { "hooks.state": state } : {};
}
