---
status: accepted
date: 2026-12-28
decision-makers: the maintainer
---

# A red card is mended beside the merge line

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

Two finished cards waited more than half an hour for two small mistakes: a new
file the dead-code check did not know, and a changed text a test looks for. The
quick check found neither, the red card was mended only after another round in
the line, and finding it took full runs of all tests. How is such a mistake
found early, and how does it hold up nobody else?

## Considered Options

- Keep [decision 1251](1251-all-tests-run-once-in-the-merge-line.md): a red card
  lets the others go first once, then Bolt fixes it in the line.
- Run all tests before Mimic again.
- Small checks in the quick check, a red card mended beside the line, and only
  what failed repeated to find its cause.

## Decision Outcome

Chosen: the third.

- The quick check also runs each product's small checks of the whole project
  (`commands.quick`) and the tests that name the end of a changed file's path.
- A red card goes to Bolt at once, in its own copy. It joins the line again only
  with other code, three rounds at most. A mend takes one of Bolt's places.
- In a red group, each card alone runs only what failed. To see whether main
  fails too, only that runs on main. Where it cannot be run in part, the group
  is halved as before.
- All tests still run before every merge, on exactly what goes into main
  ([decision 1163](1163-tests-run-where-they-find-something.md)), and merging
  holds up nothing else
  ([decision 1053](1053-merging-does-not-hold-up-the-factory.md)).

This replaces what decision 1251 said about a red card alone.

### Consequences

- Good: the cards behind a red one are merged meanwhile, and finding the card at
  fault takes seconds, not another full run.
- Good: the history says what failed.
- Bad: the quick check takes longer.
- Bad: a test that fails only now and then, which Bolt cannot fix in the code,
  sends the card to Review instead of being tried again.

### Confirmation

`merge-red.test.ts`, `merge-queue.test.ts`, `failed-only.test.ts` and
`quick-checks.test.ts` in `packages/server/test/`.
