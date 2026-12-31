# Looking back at a card

[Knowledge base](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: how does Kobble look back at how each card was built, and where do the problems it finds go?

After the factory's work on a card ends, Sieve looks back at what the agents
did and names what went oddly. Each finding becomes a signal, or a post on
Kobble's public feedback board when it is Kobble's own and you switched that
on. It is part of the factory in every project.

```mermaid
flowchart TD
  run["Work on a card ends"] --> look["Sieve reads what happened"]
  look --> found["Finding"]
  found -- "Kobble's, switch on" --> board["Kobble's feedback board"]
  found -- "everything else" --> signal["Signal"]
```

## What it names

- A command or test that hung or took far too long.
- An agent waiting, or trying the same thing again and again.
- A guide, skill or file an agent looked for that was not there, or a tool
  that was refused.
- Work done twice, or a check that failed and then passed with nothing changed.

On an opened card, **Looking back** lists what was found while it was built,
each with a link to the signal or the post.

## The same trouble is reported once

Sieve is shown the open tickets and the findings of the last four weeks. The
same trouble in other words, also in another language, belongs to the one that
is there; when in doubt it is a new one. It is counted on that finding with the
card it was seen on. When the trouble has an open ticket, the ticket gets one
more report for each new card; it does not add to what waits.

Only what cost real time or will come again is reported. A small thing that
happened once and passed is noted on the card under **Looking back** ("Noted
here, not reported"); seen again, it can be reported.

A post for Kobble's board that says the same as one already there gets a 👍
instead of a second post.

## Where a finding goes

| The finding                                         | Goes to                                                              |
| --------------------------------------------------- | -------------------------------------------------------------------- |
| About your product, or unclear                      | A signal (a bug), which Sieve sorts                                  |
| Kobble's own, switch on                             | [Kobble's feedback board](../everywhere/feedback-board.md), as a bug |
| Kobble's own, switch off                            | A signal                                                             |
| Kobble's own, but it names something of your team's | A signal; it is never posted by itself                               |

A finding waits when its way is closed (the board does not answer, or Signals
is not installed) and goes on at a later look.

## The switch

It is **Send Kobble’s own problems to its makers**, in Settings, **Advanced**,
under **Looking back**. What you chose on this computer counts. Without a
choice, the team's counts, else it is off.

The same switch decides whether [Sprocket](../everywhere/sprocket.md) and the
agents on a card send what they find wrong with Kobble by themselves.

## What goes on the public board

A post says the title, what happened, why it is Kobble's, how often it was
seen and the Kobble version. It is sent with your own GitHub sign-in. The lines
copied from the run never leave this computer.

A finding is not posted when it holds any of these:

- a name of the company or its products;
- an email, a web address or a path;
- a key or password, or quoted code.

## What it reads

Everything it reads is on this computer:

- the steps of each card's run, with how long each took;
- the Claude Code sessions of that run;
- on a Mac, when the computer slept, so a wait with the lid closed is not
  blamed on your product.

A step of 2 minutes or more also says what its time went on: an agent at work,
a command, the git hooks, GitHub, the wait for its turn to merge or for Claude
([History](factory-history.md#where-the-time-went) shows the same). A minute or
more that none of these explains, also between steps, is **nothing recorded**:
nobody knows what it went on, so Sieve may say the step could have been stuck
but does not make up a cause.

Sieve reads only a short summary of each run, and has no tools.

## Rules that hold

- It looks every ten minutes, one look at a time.
- A look covers at most the three newest runs waiting. Older ones are passed
  over.
- A trouble seen again is counted on its finding or its ticket and shows on
  both cards. It is never sent twice.
- A look that got no answer is tried again the next time.

## For agents

| Part           | Where                                                                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Server         | `packages/server/src/extensions/factory/looking-back/`: `traces.ts`, `slept.ts`, `look-back.ts`, `public-text.ts`, `looking-back.ts` |
| Team's words   | `packages/server/src/feedback/team-words.ts`, shared with what Sprocket sends                                                        |
| Kobble's board | `FeedbackBoard` in `packages/server/src/feedback/board.ts`                                                                           |
| Page           | `packages/dashboard/src/extensions/factory/`: `looking-back-found.tsx` (on the card), `looking-back-setting.tsx`                     |
| Upgrade        | `packages/server/src/upgrade/looking-back-built-in.ts`                                                                               |

- **Routes:** `GET /api/kobble/looking-back?card=<n>` and
  `POST /api/kobble/looking-back/send-to-kobble` (`on`).
- **What is kept:** `factory/settings/retrospectives.json`, never in git. The
  team's choice is `factory/looking-back.json`, which the upgrade writes for a
  team that had the former Retrospectives extension. Findings still waiting from
  it are sent on like any other; dismissed ones stay dismissed.
- **The runs:** `build-runs.json` in `<project>-factory-copies/`.
- **The sessions:** JSONL files under `~/.claude/projects/` (or
  `$CLAUDE_CONFIG_DIR`), in a folder named after the copy's path, every sign
  other than a letter or digit turned into a dash. A run's sessions are those
  that began while it lasted and on its card's branch; one that names no branch
  goes by time alone.
- **The summary:** the run's steps with their durations, a slow one with its
  parts (at most 10) and the unexplained rest, counted by
  `packages/server/src/run-times.ts`; a step or part without an end runs until
  the run ended. Then per session the calls of two minutes
  or more, calls never answered, errors, what was done three times or more, and
  its last words.
- **A signal's source** is `errors`.

Checked by tests: `looking-back.test.ts`, `looking-back-reading.test.ts` and
`upgrade-looking-back.test.ts`. Not checked: Sieve's judgement on real runs.

**Why:** [a factory on this computer only](../../decisions/0023-a-factory-on-this-computer-only.md).
