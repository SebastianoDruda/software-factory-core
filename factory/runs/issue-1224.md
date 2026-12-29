# A program that cannot be run: the note now says what failed

The waiting note shows the line that names the fault, and says to install only when the program really is missing.

Seen in the running demo, with its stand-in `claude` made to print a warning and then crash.

**Before**

> Waiting: the agent's command cannot be run on this computer (`node:internal/modules/esm/resolve:272`). Install Claude Code (…) …

**After**

> Waiting: the agent's command cannot be run on this computer (`Error [ERR_MODULE_NOT_FOUND]: Cannot find module '~/Projects/…/demo-case/not-there.mjs' imported from ~/Projects/…/demo-case/claude.m…`). The program is there but does not start: run `claude --version` (`codex --version` with Codex) in a terminal to see why. …

- [x] The note shows the fault line, with the home folder written as `~`, and no advice to install
- [x] A program that is not there is still answered with "install it"
- [x] A program that says nothing, or writes only to its normal output, or takes too long, still leaves something useful
  - Covered by tests, not tried in the demo.
- [x] git gets the same treatment, and keeps its advice about Apple's licence and tools
  - Tests only.
- [x] The chat with a kobold says "not on this computer" only when starting Claude Code failed
  - A missing working folder gave the same error from Node, so the folder is now named instead. Tests only; no AI was run.
- [ ] Why it failed that one time

**About the reported failure**

- I did not see it happen by itself. The unbroken demo `claude` passed 20 checks at once.
- In a demo, `claude` is a small Node script (`scripts/demo-case/claude.mjs`) that starts the real one. That explains a Node error although Claude Code was installed. Which file Node could not find stays unknown; the next time, the note will say.

**Good to know**

- The note is the comment on the card. Kobble's own page still shows its general sentence for this pause, as before.
- The core's published API gains `commandNotFound`. A company has nothing to do.
- Found beside this and given its own card: #1334, a missing Codex program ends Kobble instead of showing an error.
- In the demo project I made cards #921 and #922 and left them in Backlog; the builder is off again.
