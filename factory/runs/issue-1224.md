# A program that cannot be run: the note now says what failed

The waiting note now shows the line that names the fault. It says to install only when the program really is missing.

Tried in the running demo, with its stand-in `claude` first made to print a warning and crash, then taken away.

**Crashing `claude`, the note on the demo card**

> Waiting: the agent's command cannot be run on this computer (`Error [ERR_MODULE_NOT_FOUND]: Cannot find module '~/Projects/…/demo-case/not-there.mjs' imported from ~/Projects/…/demo-case/claude.m…`). The program is there but does not start: run `claude --version` (`codex --version` with Codex) in a terminal to see why.

**No `claude` at all**

> Waiting: the agent's command cannot be run on this computer (`~/Projects/…/demo-case/claude.mjs was not found`). Install Claude Code (…)

- [x] The note shows the line that names the fault, and no advice to install

  Seen on a real demo card. Before the change, it would have shown only `node:internal/modules/esm/resolve:272`.
- [x] A program that is not there is still answered with "install it"

  Seen on a second demo card.
- [x] The home folder is written as `~`

  I found one gap and fixed it: a home folder at the end of a sentence (`/home/name.`) was left as it was, so an account name could reach a public note.
- [x] A program that says nothing, writes only to its normal output or takes too long still leaves something useful

  Run through the real note code with small stand-in programs, not in the demo:
  - `it ended with exit code 3 and said nothing`
  - `Please sign in again`
  - `it did not answer within 30 seconds`
- [x] git gets the same treatment, and keeps its advice about Apple's licence

  Same way, with a stand-in `git`: broken, licence not accepted, and missing.
- [x] A kobold's chat says "not on this computer" only when starting Claude Code failed

  With `claude` missing, Doodle's chat said so. That a missing folder or another missing file is named instead is covered by tests, which pass; I did not see it on a page. No AI was run.
- [ ] Why it failed that one time

  It did not happen by itself here or while it was being built. In a demo, `claude` is a small Node script that starts the real one, which explains a Node error although Claude Code was installed. The next time, the note will say which file was missing.

**Good to know**

- The new detail is in the comment on the card. Kobble's own page still shows its general sentence for this pause ("git or the AI's app … cannot be run"), as before.
- The advice says to run `claude --version`. If `CLAUDE_PATH` points to another copy of Claude Code, that command checks a different one.
- The core's published API gains `commandNotFound`. A company has nothing to do.
- Found beside this, each with its own card: #1334 (a missing Codex program ends Kobble) and #1338 (Sprocket's typed chat shows nothing when it cannot answer).
- In the demo project, card #49 is left with its waiting note, and X-2 has one unanswered message. The builder is off and `claude` is restored.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
