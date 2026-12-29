# Kobble's agents are refused its tokens and keys, but not in every way on Claude Code

Sprocket and the other kobolds are now refused Kobble's two tokens (`owner-token`, `app-token`) and the key files in `factory/settings/` (such as `jira.env`). On Codex this holds. **On Claude Code it only holds when the command names the file.** An ordinary search or a `*` still prints the token into the conversation.

**Your decision:** merge this as a partial fix, or send it back so the files are out of Sprocket's reach however it looks. The second means a closed-off shell for Sprocket, or no shell at all, which the plan left out. The plan expected only that "a script a kobold writes" could get around the rule. In fact `grep -r . factory/settings` is enough.

**Before the fix** (seen by Build), Sprocket opened the token file:

![Before: Sprocket says it opened the token file](issue-1432-before.png)

**After**, opening it by name is refused:

![After: the file is refused](issue-1432-after.png)

**But** in my try, in the demo project with made-up values, a folder search printed the app token and the Jira key. I hid what was left of the token in the picture.

![Sprocket's table: reading tool and cat refused, grep -r not refused](issue-1432-grep.png)

- [x] Sprocket cannot open the token or key file by its name

  Tried in the running demo on Claude Code: the reading tool on `app-token` and `cat factory/settings/jira.env` were both refused. Its search tool silently left both files out. Asked casually the first time, it did not even try.

- [!] The token stays out of the conversation when Sprocket looks through the files

  Failed on Claude Code. `grep -r . factory/settings`, `grep -r <word> .` and `cat factory/settings/*` were not refused and printed them. To see it: ask Sprocket in a demo project to run one of these. `.env` files leak the same way, which was so before; that has its own card, #1476.

- [x] Codex cannot read them, also with a folder search or `*`

  Run in Codex's own sandbox with the settings Kobble builds for Sprocket: the token and key files answered "Permission denied", other files read normally. No Codex chat was run.

- [x] Sprocket is refused the command that prints the app token

  `npx software-factory app-token` was refused in the running demo. `owner-token` and the other kobolds are covered by tests, which pass.

- [~] Kobble's commands still work for an agent with these files hidden

  `card list` worked in Codex's sandbox on the demo project. I did not try the checks, or a copy; Build says it did.

- [~] Windows: the file paths are written the way Claude Code expects
  <!-- software-factory:needs windows -->

  Checked by a test only, not on a Windows computer.

**For you:** in the trial project where it happened, make new tokens with `software-factory owner-token --new` and `software-factory app-token --new`. Any program using the app token then needs the new one.

A throwaway demo or trial project that is not on your list of projects keeps its own token readable, so Bolt can still test Kobble.

I corrected the docs, which said no agent can read these files.
