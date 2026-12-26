# How Doodle builds a prototype

[Knowledge base](../../../../index.md) · [Reference](../../../index.md) · [Features](../../index.md) · [Prototypes](prototypes.md)

**Type:** Reference · Answers: how does Doodle build a prototype, and how does the team talk with it meanwhile?

## What it does

- **A short path.** Doodle reads the product's design system, builds in one
  place from the product's own pieces and adds the made-up data the change
  needs. A small change goes straight to the place and changes only what was
  asked; a bigger one (a new screen or flow, several pages, data
  the prototype lacks) takes the time it needs. Once Doodle's turn is over,
  the factory commits and pushes what it made, then checks that the
  prototype starts and its page answers, nothing more: no code checks, tests
  or hooks on a prototype
  ([decision 0040](../../../../decisions/0040-a-prototype-is-checked-by-opening-it.md)).
- **Doodle builds only in the prototype's copy.** Its turn may Edit and
  Write only inside the copy (`editFolder`, `turn-prompt.ts`). Claude Code
  cannot limit Bash to a folder, so Bash is limited by a deny list instead
  (`.env` files, the main checkout, pushing) and by Doodle's guide, which
  has it run every command from the copy. The start command is told the
  product's folder in `FACTORY_PRODUCT`. Doodle's Settings › AI models choice
  also applies to prototypes; effort defaults to medium.
- **The build is in Doodle's own message, in the chat.** Its steps (files
  changed, commands run, `run_app`) show open while it works, and
  it says what the team can now see and where, in one or two plain
  sentences; the files and libraries go on a `For the build:` line kept with
  the version, never shown in the chat. Conversations from before may hold
  messages of `tinker`, Doodle's former helper: they stay readable.
- **The team keeps talking while Doodle builds.** The box stays open: what is
  sent joins the running turn within seconds (the path of
  `coach/talk.ts`, `claude.tell`), so "make the button green" changes the
  prototype now. **Stop** ends the run and keeps what was made: it is
  committed and checked like any turn's.
- The prototype runs while it is made and opens on the page the change is
  on. Once Doodle's turn is done, a prototype that still runs and whose page
  answers is left as it is (reloaded as Doodle changed it); only
  one that stopped, crashed or does not answer is started again
  (`runsAt` in `looks.ts`), without anyone opening it.
- When a prototype cannot be made, Doodle's own message says so in plain
  words (the factory's check adds why, if it did not come up), and it never
  says it is still on it: it offers to make it again or hand off from the
  agreed picture.
- A restart of the factory while Doodle builds does not lose the prototype:
  the copy is marked as being built, and when the factory starts again what
  was made so far is kept as when a turn is stopped: committed, pushed and
  checked (`pickUpCutOff` in `finishing.ts`). The team asks for the rest.
