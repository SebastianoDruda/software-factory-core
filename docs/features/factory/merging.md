# Merging

[Knowledge base](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: when does a card's work go into main: on **Merge**, or by itself once Mimic says it works, and what happens when it clashes?

A card goes into main when you press **Merge**, or by itself when
**Auto-merge** is on and Mimic says it works. Either way, only code that
passed all tests with the newest main in it is merged.

```mermaid
flowchart TD
  start["Merge, or Auto-merge"] --> ready{"Ready to merge now?"}
  ready -- yes --> done["Merged: the card is Done"]
  ready -- no --> line["Merge line: bring in main, run all tests"]
  line --> done
  line -- "cannot get through" --> review["Waits in Review and says why"]
```

## By itself

A card merges by itself when all three are true:

- **Auto-merge** is on. It is off until you switch it on.
- Mimic said **Works**.
- At least one line on [the card's page](cards/card-page.md) is marked as
  working.

Lines left open stop nothing. Any other card waits in Review for **Merge**,
and says why.

The **Auto-merge** switch is at the head of Review, and on the **Can it be
merged?** step of [How it builds](how-it-builds.md). It is the same setting as
**When a card passes its checks** in Settings. Cards already in Review still
wait for **Merge**. If saving the switch fails, it stays as it was and the
problem shows under it.

## When you press Merge

**Merge means merged.** You find it on a card in Review, on the opened card and
in a clashing card's box. `software-factory card merge <number>` and Sprocket
press the same one. An agent merges only on your word.

It goes to the merge line, where all tests run. If they passed on it already,
with the newest main, it is merged at once. It stays in Review and says where it is:

1. "Bringing in main".
2. "Settling 2 files", when they clash: Bolt settles them.
3. "Running all tests". Red: "Fixing the tests" while Bolt
   [mends it](red-cards.md), three rounds at most.
4. "Merging". The card is Done, and its note says what Bolt changed.

Nothing is built again and Mimic does not try the card again.

### When Mimic did not say Works

| Mimic's word | What **Merge** does                                                               |
| ------------ | --------------------------------------------------------------------------------- |
| Works        | Merges, whatever lines are open.                                                  |
| Needs you    | Asks first, saying what to look at: **Merge anyway** or **Cancel**.               |
| Broken       | Asks first, saying it is broken, with the open lines: **Merge anyway** or Cancel. |

Sprocket and `card merge` are refused with the reason. Sprocket tells the team
and presses again only after their yes; on the command line it is `--anyway`.

## The merge line

One merge job runs at a time. The next card says "Merges after #942".

A card that merges by itself joins the line once Mimic said it works. The
build's **All tests** step then says "Not merged yet" and why, in the run's
[history](factory-history.md).

The merge job is a run of its own, not a second
try of the card.

A merge needs no place in **Cards at once** (mending a red card does), and runs while Bolt is switched
off or waiting to restart. Kobble restarts only after it. A restart carries the
line on, and another computer leaves the card alone. If Claude's usage limit is
reached, the job waits and carries on by itself.

While a card is being merged, **Ask for a change** and delete are refused.

## A red card

Bolt mends it beside the line, while the others are merged:
[a red card](red-cards.md).

## Cards tested together

When more than one card waits, they are tested and merged as one group:
[cards tested together](merging-together.md).

## Resolve

**Resolve**, on a clashing card, is the same job without the merge: it brings
main in, settles the clash and runs all tests. Pressing **Merge** while it runs
merges afterwards.

## When it stops

A stop that asks you something has an answer box. Any other stop says one
sentence, such as "Not merged yet: a download didn't come through.", with the
button that helps and npm's or git's own words behind **Show details**
([what it looks like](../../design/patterns/stuck.md)). The comment on the card has
the sentence first and the log folded.

- **It has a question:** Bolt asks how a clash or red tests should be settled.
  The card waits in Review. Answer there, then press **Merge** again.
- **A download doesn't come through** while the packages are installed (the
  network, or a server that does not answer): the job pauses and is tried
  again by itself, three times within about ten minutes. Only then does it
  stop, naming the server.
- **The packages don't install for another reason**, such as a lock file that
  does not fit: Bolt gets all npm said and fixes it, without waiting.
- **You press Stop:** it works until the merge itself. What was settled is
  kept, and a test run already going finishes first.
- **Main moves every time:** the card goes back to the tests three times, then
  waits in Review.
- **The code host cannot merge, or refuses:** the card waits in Review.
- **Something else breaks:** nothing is merged, and the error is in the details.

A card that was merging by itself and stops goes to Review, so Bolt does not
take it up again.

When another computer merged in between and main now differs from what was
tested, the card stays merged. A stuck card "Check main: …" appears in
Backlog, to run the checks on main.

## For agents

| What                                   | Where (`packages/server/src/extensions/factory/`)  |
| -------------------------------------- | -------------------------------------------------- |
| **Merge**, **Resolve**, **Stop**       | `merge-routes.ts`                                  |
| "Can it be merged?"                    | `builder/proven-step.ts`                           |
| The **Merge** step of a build          | `builder/merge-step.ts`                            |
| One merge job and its steps            | `builder/merge-run.ts`, `builder/merge-line.ts`    |
| Why it stopped, and tried again        | `builder/merge-stop.ts`, `halt.ts`, `halt-note.ts` |
| Walking a merge job's steps            | `builder/merge-walk.ts`                            |
| The line, kept in a file               | `builder/merge-queue.ts`, `builder/merge-jobs.ts`  |
| Sprocket's `merge_card` and the others | `support-board-buttons.ts`                         |

- The server refuses a **Needs you** or **Broken** card without `anyway`, so
  the page's question is not the only guard.
- A branch that is behind main only in the shared memory counts as holding it.
- In a job that builds nothing (an older Kobble's ask, or a card only handed
  over), Mimic tries a changed product again. An earlier **Merge** then counts
  only while the word is still **Works**.
- A card an older Kobble sent back to To do with a merge or resolve ask walks
  only the runner's steps ([decision 0058](../../decisions/0058-resolve-only-brings-main-in.md)).

Tests: `merge-*.test.ts`, `card-merge-command.test.ts` and
`local-card-merge.test.ts` in `packages/server/test/`.

**Why:** [the drawn line is the whole logic](../../decisions/0113-the-drawn-line-is-the-whole-logic.md),
[Mimic's word decides a merge](../../decisions/1041-try-its-word-decides-a-merge.md),
[Merge runs on the spot](../../decisions/0962-merge-runs-on-the-spot.md).
