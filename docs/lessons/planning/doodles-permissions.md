# Lessons from Doodle's permissions and refusals

[Knowledge base](../../index.md) · [Lessons](../index.md)

**Type:** Reference · Answers: which traps have we hit in what Doodle's session may run, and what is a refusal worth filing?

- **A rule on a command's words cannot hold a limit.** Rules such as
  `Bash(*.env*)` refused builds with `process.env`, rules naming the project's
  folder stopped Doodle reading it, and a script got past all of them. Keep:
  Doodle's shell is free, and what must not happen is held by the computer
  (`packages/core/src/agents/own-shell.ts`,
  [decision 1198](../../decisions/1198-doodle-works-in-its-copy-like-any-coding-agent.md)).
  Try a new limit for real, also from inside a script (`own-shell.test.ts`).
- **A limit must not be changeable from inside.** The script holding the
  limits lay in `/tmp`, which the shell wrote: one command replaced it. So did
  anything else run or trusted outside from a writable place (caches, the home
  folder), and the sockets under `/run` reached programs outside. Keep: give a
  sandbox its own `/tmp` and caches, write nothing else it does not need, and
  test by attacking it from inside.
- **A hook that says "allow" is how nothing is judged.** Claude Code's auto
  mode drops a broad `Bash(*)` allow rule. A `PreToolUse` hook answering
  `allow` skips the judge, and deny rules still apply. A deny rule against
  editing the project also refuses `cd <copy> && echo >> file`, as Claude Code
  reads the redirect from the project's folder: with a shell of its own, the
  `write-guard` hook keeps Edit and Write to their places instead.
- **The reading tools run outside the shell.** What the shell hides, Claude
  Code's Read and Grep still read: a `PreToolUse` `allow` had them return the
  factory's tokens. Keep: every hidden path is also a `Read` deny rule
  (`claude.ts`).
- **Git in a worktree writes into the project's repository.** Objects (never
  the packed history, so recent commits are all a script could delete), the
  copy's branch and `.git/worktrees/` are writable; the rest is read. Git then
  prints that it cannot lock `packed-refs` after some commits; the commit is
  made all the same.
- **A rule cannot add up pauses or tell containers apart, so a hook does.**
  Long pauses and database containers are refused by
  `command-guard.ts`, not by a deny rule; its refusals are in
  `permission_denials` like a rule's, and `isExpected` asks the same function
  ([what an agent may run](../../features/factory/agent-permissions.md)).
- **A rule cannot say "everything but these files".** Claude Code's permission
  rules have no "not this path", so a session that only reads but may write a
  few places gets the edit tools and a hook that refuses every other file
  (`packages/core/src/agents/write-guard.ts`)
  ([card 1028](../../../factory/runs/issue-1028-shared-memory.md)).
- **A refusal Doodle still meets is Kobble's bug, unless it is a protection
  working.** The result event has `permission_denials`; the server files each
  as a signal and Doodle never tells the team (`refusals.ts`). Keep: a new deny
  rule in `rightsFor` needs its twin in `isExpected`.
- **Codex's limits must allow Codex's own program.** Its sandbox helper starts
  Codex again inside a session's limits, so a session with restricted reads
  stopped with `execvp() of '…/codex' failed`. The folder of each link on the
  way to the program is needed, not only the real file's
  (`packages/core/src/agents/codex-limits.ts`). In a direct try, `node`, `npm`
  and `git` installed outside the system's folders were refused inside those
  limits; Doodle on Codex still made a prototype in the page that opened and
  worked. A fake app-server cannot show any of this: try it with the real Codex
  ([card 739](../../../factory/runs/issue-739-codex-doodle.md)).
- **A person's "always allow" rule runs a command outside Codex's sandbox**,
  unless the profile hides at least one thing. So every profile hides a folder
  of Kobble's own.
- **Codex keeps a worktree's git folder read-only**, also under a folder it
  writes, unless that folder is named; a name that is not there yet may be
  named too (`codex-worktrees.ts`). Without it no commit in a copy.
- **What a Codex session has can be seen without its AI.** Point a throwaway
  `CODEX_HOME` with a made-up key at a small server of your own
  (`openai_base_url`): it shows the tools offered, and can call each one. New
  models put them in an `additional_tools` item, inside one `exec` tool.
- **Codex also loads the computer's own connected tools.** A factory session
  showed tools set up for Codex on that computer, although the factory's
  arguments ask for `mcp_servers={}`. Do not count on a Codex session having
  only the factory's tools (same card).
- **Codex gets no tools from a quoted server name.** In a `--config` key
  Codex keeps the quotes as part of the name, so `mcp_servers."finish"` offered
  no `finish` tool, with no error. Write the name bare, and so use only plain
  words as names (same card).
