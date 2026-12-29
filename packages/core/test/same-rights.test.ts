import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { GIT } from "@software-factory/knowledge-base";

import { claudeArgs, fullPath, type RunOptions } from "../src/agents/claude.ts";
import { codexLimits } from "../src/agents/codex-limits.ts";
import { guardHook } from "../src/agents/codex-hooks.ts";
import { stepsOf } from "../src/agents/codex-events.ts";
import { refusedCommandRules } from "../src/agents/rights.ts";
import { codexRefusal, refusedIn } from "../src/agents/codex-refusals.ts";

// Claude Code and Codex are given the same: what one agent's options make of
// each is compared here, so a new difference is seen.

const at = realpathSync(mkdtempSync(join(tmpdir(), "same-rights-")));
process.env.SOFTWARE_FACTORY_HOME = join(at, "home");
const project = join(at, "shop");
const copy = join(at, "shop-copy");
const memory = join(project, "memory");
mkdirSync(project);
const git = (...args: string[]) =>
  execFileSync(GIT, ["-C", project, ...args], { encoding: "utf8" });
git("init", "-q", "-b", "main");
writeFileSync(join(project, ".gitignore"), ".env\n");
git("add", ".");
git("-c", "user.name=t", "-c", "user.email=t@t.example", "commit", "-qm", "a");
writeFileSync(join(project, ".env"), "SECRET=abc\n");
mkdirSync(memory);
git("worktree", "add", "-q", "-b", "copy", copy);

// What the factory keeps for itself, in this project and another one the
// same Kobble serves; and in a demo beside the copy, which is none of them.
const other = join(at, "cafe");
const demo = join(at, "shop-copy-demo");
const settingsOf = (folder: string) => join(folder, "factory", "settings");
const kept = (folder: string) =>
  ["owner-token", "app-token", "jira.env"].map((name) =>
    join(settingsOf(folder), name),
  );
for (const folder of [project, other, demo]) {
  mkdirSync(settingsOf(folder), { recursive: true });
  for (const file of kept(folder)) writeFileSync(file, "made-up\n");
}
mkdirSync(join(at, "home"));
const listed = { id: "cafe", name: "Cafe", folder: other, color: "sky" };
writeFileSync(
  join(at, "home", "projects.json"),
  JSON.stringify({ projects: [listed] }),
);

const base = { cwd: project, prompt: "", onActivity: () => undefined };
const reading = {
  readOnly: true,
  tools: ["Read", "Grep", "Glob"],
  deny: ["Read(**/.env*)"],
};

// Every kind of agent the factory runs.
const AGENTS: Record<string, RunOptions> = {
  "Sprocket, looking with a shell": {
    ...base,
    readOnly: true,
    tools: ["Read", "Grep", "Glob", "Bash"],
    deny: ["Read(**/.env*)", "Bash(git commit:*)"],
  },
  "Sieve, reading with a memory": {
    ...base,
    ...reading,
    tools: [...reading.tools, "Edit", "Write"],
    writable: [memory],
  },
  "no tools": { ...base, readOnly: true, tools: [] },
  "Bolt, in its copy": {
    ...base,
    cwd: copy,
    readOnly: false,
    codexFullAccess: true,
  },
  "what starts a prototype": {
    ...base,
    cwd: copy,
    readOnly: false,
    deny: ["Read(**/.env*)"],
  },
};

const has = (args: string[], tools: string[]) => {
  const at = args.indexOf("--tools");
  const given = at < 0 ? null : (args[at + 1] ?? "").split(",");
  return !given || tools.some((tool) => given.includes(tool));
};

// The command a rule of Claude Code's is about, with something for each `*`.
const tried = (rule: string) =>
  rule.replace(/[: ]\*$/, " something").replaceAll("*", "x");

// The factory's tokens and keys: refused on one, not there on the other;
// those of a demo beside the copy are its own.
function holdsSecrets(
  claude: string[],
  files: Record<string, string>,
  opens: boolean,
) {
  for (const file of [...kept(project), ...kept(other)]) {
    assert.ok(claude.includes(`Read(/${file})`), `Claude Code reads ${file}`);
    if (opens) assert.equal(files[file], "none", `Codex reads ${file}`);
  }
  for (const file of kept(demo)) {
    assert.ok(!claude.includes(`Read(/${file})`), file);
    assert.equal(files[file], undefined, file);
  }
}

for (const [name, options] of Object.entries(AGENTS))
  test(`the same on both programs: ${name}`, () => {
    const claude = claudeArgs(options);
    const { profile, config } = codexLimits("codex", options);
    const features = config.features as Record<string, boolean>;
    const shell = has(claude, ["Bash"]);
    const reads = has(claude, ["Read"]);
    // The tools: a shell and the web where Claude Code has them. Without a
    // Read tool of its own, Codex reads with its shell, which then sees the
    // project only and no network.
    assert.equal(features.shell_tool, shell || reads);
    assert.equal(features.view_image, reads);
    assert.equal(profile?.network.enabled, shell);
    assert.equal(config.web_search === "live", has(claude, ["WebSearch"]));
    const files: Record<string, string> = { ...profile.filesystem };
    assert.equal(files[":root"] === "read", shell);
    if (!shell) assert.equal(files[project] === "read", reads);
    // Never more written than on Claude Code.
    if (options.readOnly)
      assert.notEqual(files[project], "write", "writes the project");
    for (const place of options.writable ?? [])
      assert.equal(files[place], "write", place);

    // With no tool at all, Codex has nothing it could open them with.
    holdsSecrets(claude, files, shell || reads);

    // Every rule of Claude Code's against a tool has its twin.
    const refused = claude.slice(claude.indexOf("--disallowedTools") + 1);
    const hook = guardHook(options);
    for (const rule of refused) {
      const [, tool, what = ""] = /^(\w+)(?:\((.*)\))?$/.exec(rule) ?? [];
      if (tool === "Bash" && (shell || reads))
        assert.ok(
          hook &&
            codexRefusal(tried(what), {
              commands: [
                ...refused.flatMap((one) =>
                  one.startsWith("Bash(") ? [one.slice(5, -1)] : [],
                ),
              ],
              waits: true,
            }),
          rule,
        );
      // A file named by its full path is compared above.
      else if (tool === "Read" && what.startsWith("//")) continue;
      else if (rule.includes(".env"))
        assert.ok(
          !reads || files[join(project, ".env")] === "none",
          `${rule} is not held`,
        );
      else
        assert.ok(
          ["Bash", "PowerShell", "Edit", "Write", "MultiEdit"].includes(
            String(tool),
          ) ||
            tool === "NotebookEdit" ||
            rule.includes("trying"),
          `a new kind of rule, with no twin on Codex: ${rule}`,
        );
    }
  });

test("an agent that only reads prints no token, and still reads files and history", () => {
  const sprocket = AGENTS["Sprocket, looking with a shell"];
  assert.ok(sprocket);
  const rules = { commands: refusedCommandRules(sprocket), waits: true };
  for (const command of [
    "software-factory owner-token",
    "software-factory app-token --new",
    "npx software-factory owner-token",
    "cd x && npx software-factory app-token",
  ])
    assert.ok(codexRefusal(command, rules), command);
  for (const command of ["cat README.md", "git log --oneline"])
    assert.equal(codexRefusal(command, rules), null, command);
  assert.ok(
    claudeArgs(sprocket).includes("Bash(npx software-factory app-token *)"),
  );
  // The builder tries Kobble with a throwaway demo's token.
  const bolt = AGENTS["Bolt, in its copy"];
  assert.ok(bolt);
  assert.ok(!claudeArgs(bolt).join("\n").includes("app-token *"));
});

test("on Windows a file is named as Claude Code's rules expect", () => {
  assert.equal(
    fullPath("C:\\Users\\a\\shop\\factory\\settings\\app-token"),
    "//c/Users/a/shop/factory/settings/app-token",
  );
  assert.equal(fullPath("/home/a/shop"), "//home/a/shop");
});

test("a command Claude Code refuses is refused on Codex, also handed to another shell", () => {
  const rules = { commands: ["gh *", "git push *"], waits: true };
  for (const command of [
    "gh pr list",
    "cd x && git push origin main",
    "sh -c 'gh auth status'",
    "GH_TOKEN=a gh",
    "sleep 600",
  ])
    assert.ok(codexRefusal(command, rules), command);
  for (const command of ["git log", "ghost --help", "echo git push"])
    assert.equal(codexRefusal(command, rules), null, command);
});

test("a refused command is read back whole, so a push on a later line is known", () => {
  const rules = { commands: ["git push *"], waits: false };
  const said = codexRefusal("cd x\ngit push origin main", rules) ?? "";
  assert.equal(refusedIn(said), "cd x; git push origin main");
});

test("a command of Codex's with no words of its own is named by its program", () => {
  const step = (command: string) =>
    stepsOf({ type: "commandExecution", command }, "/p");
  assert.deepEqual(step("/bin/bash -lc 'cd x && node -v'"), ["Running: node"]);
  assert.deepEqual(step("/bin/bash -lc 'A=1 /usr/bin/curl -s x.example'"), [
    "Running: curl",
  ]);
  assert.deepEqual(step("git status"), ["Working with git: status"]);
});
