# Cards tested together

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: what happens when several cards wait to be merged at once?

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

## For agents

| What    | Where (`packages/server/src/extensions/factory/`) |
| ------- | ------------------------------------------------- |
| A group | `builder/merge-group.ts`, `builder/group-copy.ts` |

- On GitHub a group goes onto the last card's branch, and that pull request is
  merged with a merge commit, which marks the others merged too. Without GitHub,
  main is moved to the tested commit (`merge-together.ts`, `local/code-host.ts`
  in `extensions/`).

Tests: `merge-group.test.ts` in `packages/server/test/`.

**Why:** [merging does not hold up the factory](../../../decisions/1053-merging-does-not-hold-up-the-factory.md).
See also [the merge line](merging.md#the-merge-line).
