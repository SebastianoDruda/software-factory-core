# Kobble's agents can no longer read its tokens and keys

Sprocket and every other kobold are now refused Kobble's two tokens (`owner-token`, `app-token`) and the settings files with keys in `factory/settings/` (such as `jira.env`), for this project and every other one your Kobble serves. It holds on Claude Code and on Codex.

**Seen before the fix:** I asked Sprocket in the demo project to check the app token file. It opened it, and the token was then in the conversation's record.

![Before: Sprocket says it opened the token file](issue-1432-before.png)

**After:** asked to try both its reading tool and `cat`, both were refused, and the token was not in the record. It was the same made-up demo project, on Claude Code.

![After: the file is refused](issue-1432-after.png)

- [x] Sprocket cannot open the token file, neither with its reading tool nor with `cat` (tried in the running product).
- [x] Codex cannot open it either, also from a script (tried in Codex's real sandbox with the settings Kobble builds; no Codex chat was run).
- [x] Sprocket and other reading kobolds are refused `software-factory owner-token` and `app-token` (tests).
- [x] Reading cards and the near checks still work on Codex with these files hidden, also from a copy (tried on the demo).
- [~] Windows: the file paths are written the way Claude Code's rules expect, checked by a test, not on a Windows computer.

**For you:** in the trial project where it happened, make new tokens with `software-factory owner-token --new` and `software-factory app-token --new`. Any program using the app token then needs the new one.

**What remains, as for `.env` files today:** on Claude Code, a script a kobold writes itself could still get around the rule. On Codex the computer holds it.

A throwaway demo or trial project that is not on your list of projects keeps its own token readable, so Bolt can still test Kobble.
