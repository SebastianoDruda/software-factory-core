# The shared memory

[Knowledge base](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: where is what people like, what is true and what must hold, and how does it reach everybody?

Each project has one memory: small Markdown files in `factory/memory/`, one
subject each, which people and agents read, change and add to. It starts with
`taste/` (how people like things decided), `facts/` (what is true), `rules/`
(what must always hold) and a `README.md` that says what goes where. The
README also names `direction/` (where the product is heading and what it will
not do, with why), which is made with its first line. A new
subject is a new file or folder; Kobble needs no change to find it. The
product's design pages are part of it and stay where they are: the pages
`design` in `factory.json` names, and the other pages in the folders they stand
in (the pages of the parts). A named page in `docs/` itself, or in a general
folder such as `docs/built/`, counts alone (`designOf`).

## How a line is written

What people like is written as the preference behind their words, never the
words themselves: one neutral sentence with why, no wider than what was said,
and a line that says something similar is made better instead of getting a
second one. A rule stays exactly as somebody said yes to it. The memory's
`README.md`, the pages of Doodle and Sieve and the private notes' guide say so;
no tool or check holds it.

## Every agent reads it

Every turn of every Claude Code or Codex session in a folder with a memory
gets the rules in full and a list of the other files and design pages with
their first lines, made from the folder each time; a session that cannot open
files (Mimic) gets all of it. A conversation gets it again only once it
changed. It is added in one place (`src/memory/agents.ts`, `block.ts`).

Claude Code's own private memory is off for every session Kobble starts
(`CLAUDE_CODE_DISABLE_AUTO_MEMORY`, `packages/core/src/agents/claude-process.ts`).

## Who writes it

| Who                | What                                                                              |
| ------------------ | --------------------------------------------------------------------------------- |
| Doodle             | what people say while they explore; asks before a rule, says nothing of the rest  |
| Sieve              | what several signals or interviews say about people; how the team wants it sorted |
| Sprocket           | what somebody tells it                                                            |
| Bolt and Try it    | on the card's branch                                                              |
| The Expert's rules | a confirmed house rule is a line of `rules/house-rules.md`                        |
| People             | any file, like any other                                                          |

The guides say this in a line or a short list. An agent that only reads is
allowed to write `factory/memory/` and the design pages, and nothing else in
the project (`writable` in `claude.ts`, held by `write-guard.ts`). A file
such a session writes empty is removed.

Right after a write the same hook tells the agent to say it (Claude Code only;
not Doodle, whose writes Kobble shows itself). In the chat a write reads "Wrote
in the shared memory".

How Doodle remembers stands in one page of its own,
`packages/skills/doodle/docs/remember.md`, which the `plan` skill reads too:
what goes where, that a decision about looks changes the design page itself
(with its examples), and that what somebody says clearly is written at once and everything else once the
talk moves on (a doubt or a question writes nothing). Where the product is
heading and a clear “we won't do that” go to `direction/`, with why; a dropped
idea or a way not picked does not. Before suggesting or planning an idea Doodle
reads it, and when the idea goes against a line, asks whether that line still
holds. Its part
**At every message** also goes with each message.

## How it is shared

`src/memory/sync.ts`, every 15 seconds while the factory runs:

- A design page is never taken away through this branch: a computer that does
  not count it (an older Kobble) would otherwise remove it everywhere.
- A change holds at once on this computer. A minute after the last one it is
  pushed to the branch `factory/memory`, never to main, with `[skip ci]`.
- Another computer's changes are folded in every two minutes. Changes in
  different places are both kept; in the same place the newer holds, and
  Doodle's panel says so. Without internet it is pushed later.
- A person's change on main counts as the newest. A version the memory had
  before (a card bringing it along) changes nothing.
- A card's branch takes the memory when main is brought in, so it stands in
  the pull request and can be corrected there (`bring.ts`). The memory alone
  never starts the tests again or holds a merge.
- An update of the owner's folder is not stopped by memory files Kobble holds.
- It waits while the folder is on another branch than the one work goes into.

## What stays on this computer

- A file with a name Kobble knows from signals, interviews or personas, an
  email or street address, or a key (`screen.ts`). In a design page only the
  lines main does not have are looked at, so its own example addresses hold
  nothing back.
- In a public project (or one Kobble cannot tell), every folder but `taste/`
  and `rules/` (so `direction/` stays until the team allows it); and a folder the README marks `Private:`. A line
  `May be shared: facts/` in the README shares it (`sharing.ts`).

The chat says why, with Doodle's next answer.

## What Kobble says in the chat

Each sentence or list item Doodle wrote shows under its answer as one small note, "Remembered:
…" (`added.ts`, `memory-lines.ts`, `memory-lines.tsx`). Pressed, it shows the
line with its why and **Forget it**, which takes the line out and tells Doodle.
With what they'll get, the remembered lines of the talk stand together in its
box as **What I'll remember**, each with **Forget it** (`remembered.ts`). For a
design page Doodle then also takes out the examples it added. A sentence that
now says less, since a case of it went another way, is not listed as new, and
**Forget it** on the new words puts the old ones back. A folder that stays here (asked whether it may be shared) and a file with a
name or a key show there too. What was carried over from private notes, or
changed on two computers, is only for information: it stands in Doodle's panel
(`memory-panel.tsx`). A line waits until there is an answer to stand under.
Doodle is told of it and not to say it. It is kept in `conversation.md`.

## Private notes from before

Carried over once on each computer:
[private notes from before](private-notes.md).

## Where it shows

The files stand beside Doodle's own in Doodle's panel.

## Checked and not checked

Checked by tests: `memory-sharing.test.ts`, `memory-cards.test.ts`,
`memory-house-rules.test.ts`, `memory-notes.test.ts`, `memory-doodle.test.ts`,
`upgrade-shared-memory.test.ts`, and in the core `memory-agents.test.ts`,
`memory-start.test.ts`. Not checked: a repository on GitHub with a protected
main; a Codex session writing the memory.
