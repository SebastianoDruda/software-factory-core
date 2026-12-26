# Merging

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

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
- At least one line on [the card's page](cards/card-page.md) is ticked.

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

If the card's branch already holds the newest main, all tests passed on it and
no other merge is waiting, it is merged at once. Otherwise it goes to the merge
line. It stays in Review and says where it is:

1. "Bringing in main".
2. "Settling 2 files", when they clash: Bolt settles them.
3. "Running all tests", and "Fixing the tests" for one round when they are red.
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

A card joins the line on its own when it merges by itself and:

- main moved while it was built, so it does not go back to **All tests** first;
- Mimic changed its code, so the line runs the tests;
- another merge is already waiting.

A merge needs no place in **Cards at once**, and runs while Bolt is switched
off or waiting to restart. Kobble restarts only after it. A restart carries the
line on, and another computer leaves the card alone. If Claude's usage limit is
reached, the job waits and carries on by itself.

While a card is being merged, **Ask for a change** and delete are refused.

## Cards tested together

When more than one card waits to be merged, they go as one group: the newest
main, then each card in the line's order, then all tests once. Each says
"Running all tests, together with #12 and #14".

| What happens                               | What follows                                                                                     |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| All tests pass                             | Main moves straight to the tested state, never only part of a group. Every card is Done.         |
| Tests are red                              | The group is dissolved. Each card says "Red together with #12 and #14, now tested alone".        |
| A card clashes with main                   | It is settled on its own branch first.                                                           |
| A card clashes with an earlier one of them | It goes in a later round.                                                                        |
| You press **Stop** on one                  | It is taken out, and the others start again without it.                                          |
| Main moves during the tests                | They are put together again from the newest main, three times at most, then they wait in Review. |

No agent fixes a group. A card that joins the line meanwhile waits for the next
one, and a **Resolve** never joins. A restart goes on with the same cards, and
each card keeps a run of its own in the history.

GitHub does this only where merge commits are allowed. With only squash or
rebase, or a code host that cannot merge a group, cards merge one by one.

## Resolve

**Resolve**, on a clashing card, is the same job without the merge: it brings
main in, settles the clash and runs all tests. Pressing **Merge** while it runs
merges afterwards.

## When it stops

- **It has a question:** a clash Bolt cannot settle, or tests still red. The
  card waits in Review. Answer there, then press **Merge** again.
- **You press Stop:** it works until the merge itself. What was settled is
  kept, and a test run already going finishes first.
- **Main moves every time:** the card goes back to the tests three times, then
  waits in Review.
- **The code host cannot merge, or refuses:** the card waits in Review.
- **Something else breaks:** nothing is merged, and the card says the error.

A card that was merging by itself and stops goes to Review, so Bolt does not
take it up again.

When another computer merged in between and main now differs from what was
tested, the card stays merged. A stuck card "Check main: …" appears in
Backlog, to run the checks on main.

## For agents

| What                                   | Where (`packages/server/src/extensions/factory/`) |
| -------------------------------------- | ------------------------------------------------- |
| **Merge**, **Resolve**, **Stop**       | `merge-routes.ts`                                 |
| "Can it be merged?"                    | `builder/proven-step.ts`                          |
| The **Merge** step of a build          | `builder/merge-step.ts`                           |
| One merge job and its steps            | `builder/merge-run.ts`, `builder/merge-line.ts`   |
| The line, kept in a file               | `builder/merge-queue.ts`                          |
| A group                                | `builder/merge-group.ts`, `builder/group-copy.ts` |
| Sprocket's `merge_card` and the others | `support-board-buttons.ts`                        |

- The server refuses a **Needs you** or **Broken** card without `anyway`, so
  the page's question is not the only guard.
- A branch that is behind main only in the shared memory counts as holding it.
- A card an older Kobble sent back to To do with a merge or resolve ask walks
  only the runner's steps ([decision 0058](../../../decisions/0058-resolve-only-brings-main-in.md)).

Tests: `merge-*.test.ts`, `card-merge-command.test.ts` and
`local-card-merge.test.ts` in `packages/server/test/`.

**Why:** [the drawn line is the whole logic](../../../decisions/0113-the-drawn-line-is-the-whole-logic.md),
[Mimic's word decides a merge](../../../decisions/1041-try-its-word-decides-a-merge.md),
[Merge runs on the spot](../../../decisions/0962-merge-runs-on-the-spot.md),
[merging does not hold up the factory](../../../decisions/1053-merging-does-not-hold-up-the-factory.md).
