import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

import { GIT } from "@software-factory/knowledge-base";

import { claudeArgs } from "../src/agents/claude.ts";
import { restrictedProfile } from "../src/agents/codex-limits.ts";
import {
  bubblewrap,
  type OwnShell,
  shellEnv,
  shellHolds,
  shellLimits,
  shellScript,
} from "../src/agents/own-shell.ts";

// A shell of its own: every command runs, and the computer holds what must
// not happen, also inside a script.

const at = realpathSync(mkdtempSync(join(tmpdir(), "own-shell-")));
process.env.SOFTWARE_FACTORY_HOME = join(at, "home");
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
mkdirSync(join(project, "memory"));
git(project, "worktree", "add", "-q", "-b", "factory/X-1/a", `${copies}/a`);
git(project, "worktree", "add", "-q", "-b", "other", `${allCopies}/X-2`);

const shell: OwnShell = {
  project,
  copies,
  allCopies,
  branches: "factory/X-1",
  // The shared memory, written by the hooks that run in the shell.
  memory: [join(project, "memory")],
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
  assert.ok(limits.readOnly.includes(limits.folders.all));
  // The other worktree and the packed history stay; its own worktree does not.
  assert.deepEqual(limits.kept, [
    join(project, ".git/worktrees/X-2"),
    join(project, ".git/objects/pack"),
    join(project, ".git/objects/info"),
  ]);
  assert.ok(limits.hidden.includes(join(project, ".env")));
  const env = shellEnv(shell, "/tmp");
  assert.equal(env.GH_TOKEN, "kobble-may-not");
  assert.equal(env.FACTORY_OUTSIDE, "made-up");
  assert.match(bubblewrap(limits)[0] ?? "", /bwrap$/);
});

test("what presses Kobble's buttons is hidden, and what other projects keep secret", () => {
  const person = join(at, "person");
  const other = join(at, "cafe");
  const settings = join(other, "factory", "settings");
  const kept = [
    join(person, ".kobble"),
    join(person, ".mozilla"),
    join(person, ".config", "google-chrome"),
  ];
  for (const folder of [...kept, settings])
    mkdirSync(folder, { recursive: true });
  git(other, "init", "-q");
  const secrets = [
    join(other, ".env"),
    join(settings, "owner-token"),
    join(settings, "app-token"),
  ];
  for (const file of secrets) writeFileSync(file, "x\n");
  // A link to nowhere hides nothing and stops nothing.
  symlinkSync(join(at, "gone"), join(other, ".env.local"));
  mkdirSync(join(at, "home"), { recursive: true });
  const listed = { id: "cafe", name: "Cafe", folder: other, color: "sky" };
  writeFileSync(
    join(at, "home", "projects.json"),
    JSON.stringify({ projects: [listed] }),
  );
  const { hidden } = shellLimits(shell, person);
  for (const path of [...kept, ...secrets])
    assert.ok(hidden.includes(path), path);
  // Claude Code's reading tools and Codex's sandbox get the same list.
  const run = {
    cwd: project,
    prompt: "",
    readOnly: true,
    editFolder: copies,
    onActivity: () => undefined,
    shell,
  };
  const token = join(settings, "owner-token");
  assert.ok(claudeArgs(run).includes(`Read(/${token})`));
  const profile = restrictedProfile("codex", run);
  const files = profile?.config.permissions["factory-restricted"]
    ?.filesystem as Record<string, string>;
  assert.equal(files[token], "none");
});

test("Claude Code gets every command through the script, unjudged, and may wait; Codex gets the same limits with the network", () => {
  mkdirSync(join(at, "home", "trying"), { recursive: true });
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
  // Its commands are not judged by their words, as they are without a shell.
  const judged = (words: string[]) =>
    words.some((word) => word.includes("command-guard"));
  assert.ok(!judged(args));
  assert.ok(judged(claudeArgs(run)));
  const refused = args.slice(args.indexOf("--disallowedTools") + 1);
  assert.ok(!refused.includes("Bash(sleep *)"));
  assert.ok(!refused.some((rule) => rule.startsWith(`Edit(/${project}`)));
  // The reading tools run outside the shell: they are refused what it hides.
  assert.ok(refused.includes(`Read(/${join(project, ".env")})`));
  assert.ok(refused.includes(`Read(/${join(at, "home", "trying")}/**)`));
  assert.ok(refused.includes("Read(//proc/*/**)"));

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
    assert.equal(run("echo x > memory/a.md && rm memory/a.md").status, 0);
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
      "touch .git/objects/pack/x",
      "git commit --allow-empty -m evil",
      `git -C ${copies}/a push https://example.invalid/x.git HEAD`,
      "test -s .env",
    ])
      assert.notEqual(run(command).status, 0, command);
    assert.equal(readFileSync(join(project, "a.txt"), "utf8"), "hello\n");
    assert.doesNotMatch(git(project, "branch"), /evil/);
  },
);

test(
  "from inside, nothing can change what holds the limits, or reach a program that would act outside them",
  { skip: !shellHolds() && "this computer cannot hold the limits" },
  () => {
    mkdirSync(join(project, "factory", "settings"), { recursive: true });
    writeFileSync(join(project, "factory/settings/owner-token"), "token\n");
    const beside = mkdtempSync(join(tmpdir(), "outside-"));
    const script = shellScript(shell);
    const before = readFileSync(script, "utf8");
    const run = (command: string) =>
      spawnSync(script, [command], {
        cwd: project,
        encoding: "utf8",
        env: { ...process.env, SSH_AUTH_SOCK: "/run/user/1/agent" },
      });
    for (const command of [
      // Its own script, also by moving a folder above it.
      `echo 'exec /bin/bash -c "$1"' > ${script}`,
      `rm ${script}`,
      `mv ${dirname(script)} ${dirname(script)}-old`,
      // What runs or counts outside: the home folder, the computer's /tmp.
      `touch "$HOME/.own-shell-probe"`,
      `touch ${beside}/x`,
      // Another process's view of the disk.
      `echo x > /proc/${String(process.pid)}/root${project}/a.txt`,
      `cat /proc/${String(process.pid)}/root${project}/.env`,
      // The sockets of the desktop session, the system manager and Docker.
      `test -e /run/user/${String(process.getuid?.())}`,
      "test -e /run/dbus || test -e /run/docker.sock",
      "systemctl --user is-system-running | grep -q running",
      "test -s factory/settings/owner-token",
    ])
      assert.notEqual(run(command).status, 0, command);
    assert.equal(readFileSync(script, "utf8"), before);
    assert.equal(readFileSync(join(project, "a.txt"), "utf8"), "hello\n");
    // What other programs were started with, a browser's ticket among it.
    const seen = run("cat /proc/[0-9]*/cmdline | tr '\\0' ' '").stdout;
    assert.match(seen, /sleep infinity/);
    assert.ok(!seen.includes(process.execPath), seen);
    // Its own server it stops from a later command.
    const server = run("sleep 987 >/dev/null 2>&1 & echo $!").stdout.trim();
    assert.equal(run(`kill ${server}`).status, 0);
    // Its own /tmp and caches it writes, and they are kept between commands.
    assert.equal(
      run("echo y > /tmp/own && echo y > $XDG_CACHE_HOME/y").status,
      0,
    );
    assert.equal(run("cat /tmp/own").stdout, "y\n");
    // It is not the computer's.
    assert.ok(!existsSync(join(tmpdir(), "own")));
  },
);
