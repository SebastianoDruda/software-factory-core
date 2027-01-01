# Merging

[Knowledge base](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: when does a card's work go into main: on **Merge**, or by itself once Mimic says it works, and what happens when it clashes?

A card goes into main when you press **Merge**, or by itself when
**Auto-merge** is on and Mimic says it works. Either way, only code that
passed all tests with the newest main in it is merged. When the card's branch
on the code host has moved since, nothing is merged and the card goes back to
the tests.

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

From the card's window in the [Your turn bar](cards/stuck-cards.md#the-report),
which says all of this, **Merge** merges at once.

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

## A clash

A clashing card has one button, **Merge**: it brings main in, settles the
clash, runs all tests and merges. It asks first like every other **Merge**.
Where Kobble does not merge itself (the code host's own button does), the one
button is **Resolve**.

**Resolve** is the same job without the merge. Sprocket can press it too, and
a stopped one says **Resolve again**. Pressing **Merge** while it runs merges
afterwards.

## When it stops

A merge that cannot get through says why, once, and the card waits:
[when a merge stops](merge-stops.md).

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
