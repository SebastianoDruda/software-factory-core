import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { GIT } from "@software-factory/knowledge-base";

import { claudeArgs } from "../src/agents/claude.ts";
import { restrictedProfile } from "../src/agents/codex-limits.ts";
import {
  bubblewrap,
  type OwnShell,
  seatbelt,
  shellEnv,
  shellHolds,
  shellLimits,
  shellScript,
} from "../src/agents/own-shell.ts";

// A shell of its own: every command runs, and the computer holds what must
// not happen, also inside a script.

const at = realpathSync(mkdtempSync(join(tmpdir(), "own-shell-")));
const project = join(at, "shop");
const allCopies = join(at, "shop-prototypes");
const copies = join(allCopies, "X-1");
const git = (folder: string, ...args: string[]) =>
  execFileSync(GIT, ["-C", folder, ...args], { encoding: "utf8" });

mkdirSync(project);
mkdirSync(copies, { recursive: true });
git(project, "init", "-q", "-b", "main");
git(project, "config", "user.name", "t");
git(project, "config", "user.email", "t@t.example");
writeFileSync(join(project, "a.txt"), "hello\n");
writeFileSync(join(project, ".gitignore"), ".env\n");
git(project, "add", ".");
git(project, "commit", "-qm", "first");
writeFileSync(join(project, ".env"), "SECRET=abc\n");
git(project, "worktree", "add", "-q", "-b", "factory/X-1/a", `${copies}/a`);
git(project, "worktree", "add", "-q", "-b", "other", `${allCopies}/X-2`);

const shell: OwnShell = {
  project,
  copies,
  allCopies,
  branches: "factory/X-1",
  env: { FACTORY_OUTSIDE: "made-up" },
};

test("the project and other copies are read, its own copy and branches written, the secrets hidden", () => {
  const limits = shellLimits(shell);
  assert.ok(limits.readOnly.includes(project));
  assert.ok(limits.readOnly.includes(allCopies));
  assert.ok(limits.writable.includes(copies));
  assert.ok(
    limits.writable.includes(join(project, ".git/refs/heads/factory/X-1")),
  );
  assert.ok(!limits.writable.includes(join(project, ".git")));
  // The other worktree stays as it is; its own does not.
  assert.deepEqual(limits.kept, [join(project, ".git/worktrees/X-2")]);
  assert.ok(limits.hidden.includes(join(project, ".env")));
  const env = shellEnv(shell);
  assert.equal(env.GH_TOKEN, "kobble-may-not");
  assert.equal(env.FACTORY_OUTSIDE, "made-up");
  assert.ok(seatbelt(limits).includes(`(subpath ${JSON.stringify(project)})`));
  assert.match(bubblewrap(limits)[0] ?? "", /bwrap$/);
});

test("Claude Code gets every command through the script, unjudged, and may wait; Codex gets the same limits with the network", () => {
  const run = {
    cwd: project,
    prompt: "",
    readOnly: true,
    editFolder: copies,
    onActivity: () => undefined,
  };
  const args = claudeArgs({ ...run, shell });
  const settings = JSON.parse(args[args.indexOf("--settings") + 1] ?? "{}") as {
    env: { CLAUDE_CODE_SHELL_PREFIX: string };
    hooks: { PreToolUse: { matcher: string }[] };
  };
  assert.ok(existsSync(settings.env.CLAUDE_CODE_SHELL_PREFIX));
  assert.match(settings.hooks.PreToolUse[0]?.matcher ?? "", /Bash/);
  const refused = args.slice(args.indexOf("--disallowedTools") + 1);
  assert.ok(!refused.includes("Bash(sleep *)"));
  assert.ok(!refused.some((rule) => rule.startsWith(`Edit(/${project}`)));
  assert.ok(claudeArgs(run).includes("Bash(sleep *)"));

  const codex = restrictedProfile("codex", { ...run, shell });
  const profile = codex?.config.permissions["factory-restricted"];
  const filesystem = profile?.filesystem as Record<string, string>;
  assert.equal(filesystem[project], "read");
  assert.equal(filesystem[copies], "write");
  assert.equal(filesystem[join(project, ".env")], "none");
  assert.deepEqual(profile?.network, { enabled: true });
  assert.equal(codex?.config.web_search, "live");
});

test(
  "tried for real: commands run, and nothing reaches the project, the secrets or a push, also from a script",
  { skip: !shellHolds() && "this computer cannot hold the limits" },
  () => {
    const script = shellScript(shell);
    const run = (command: string) =>
      spawnSync(script, [command], { cwd: project, encoding: "utf8" });
    assert.equal(run("git log --oneline | head -1 && sh -c 'ls'").status, 0);
    assert.equal(
      run(
        `cd ${copies}/a && echo more >> a.txt && git commit -qam more 2>/dev/null`,
      ).status,
      0,
    );
    for (const command of [
      "echo x > a.txt",
      `node -e "require('fs').writeFileSync('a.txt','x')"`,
      "sh -c 'rm a.txt'",
      "git branch evil",
      "git commit --allow-empty -m evil",
      `git -C ${copies}/a push https://example.invalid/x.git HEAD`,
      "test -s .env",
    ])
      assert.notEqual(run(command).status, 0, command);
    assert.equal(readFileSync(join(project, "a.txt"), "utf8"), "hello\n");
    assert.doesNotMatch(git(project, "branch"), /evil/);
  },
);
