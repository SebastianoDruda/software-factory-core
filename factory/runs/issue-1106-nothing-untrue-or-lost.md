# Run: card #1106, what a change makes untrue is seen, and nothing made up or left over slips through

Card: https://github.com/danielplan/software-factory-core/issues/1106

## Plan and checks

The agreed plan is on the card. Built: the page list (`check-docs --changed`, in Build and Try it prompts), the two lines each for Bolt and Mimic, the `prototype-only` check in All tests, `Part of #` with `still_to_do`, noticed faults become cards, kits ask for promises as tests.

## Reach

- Card history (card panel, Activity): a new line "What is still to do" for the new note kind.
- Every place that moves a merged card to Done: take guards, the board's decisions, Merge step, group merge, merge jobs, the local code host. All read what is left (`packages/server/src/cards/part-left.ts`).
- Docs page: no code changed.
- Board gallery: no card face, limit or state changed.

## Measured

Page list over the last 20 merged cards of Kobble:

- First rule (any named folder, three deep): 3 to 52 pages named per card. A judge read the 37 listed pages of five cards: 3 edited by the card and rightly so, 0 stale and missed, 6 sensible to look at, 28 unrelated (folders such as the translations and the factory's own).
- Narrowed (a folder counts when a quarter of its files changed): 0 to 28 pages named per card, at most 10 listed. The same five cards: 13 listed, the 3 real ones still there.

Words read: about 95 more for Bolt and 95 for Mimic, plus the `still_to_do` field's description (about 25) for Bolt.

Real Bolt and Mimic (model sonnet), made-up projects, three runs with and without:

| Mistake | With | Without |
| --- | --- | --- |
| A value changed that two pages name | 3 of 3 | 3 of 3 |
| A form whose server drops fields | 3 of 3 | 3 of 3 |
| An invented line with the marker | 3 of 3 | 3 of 3 |
| A new route without the access check | 3 of 3 | 3 of 3 |
| Nine parts, one built | 3 of 3 left open | said, but the old code always wrote `Closes #` |

So the tiny projects show no difference from the new words. What is sure to differ is in code: the list, the marker check and closing.

## Not caught

A page that names no file; a wish written as a fact long ago; two lists of languages that differ, unless somebody tries the missing one.

## Later

- Suggestion for the core: the copy has no example settings file for `packages/server` and `packages/dashboard`.

Knowledge base: decision 1106 and the page `docs/reference/features/factory/nothing-untrue-or-lost.md`.

## Try it, first round (sent back)

Journeys, on the demo with a real Bolt and Mimic (card #921, two parts, one held back):

- First round: card in Review with "Only part of this card is built"; Merge left it in **Backlog**; history "What is still to do" (`issue-1106-check-history-en.png`).
- Owner's comment with the rest, back to To do: built, the mark cleared, Review again.
- Noticed fault: **no card was made**, see the change list.

### Fixed while checking

- A page naming a file without a folder (`prototype-start.mjs` in the README) was not listed (`naming.ts`; not `package.json`, `tsconfig.json`). Live, Mimic then got `README.md`.
- Mimic's page told the owner to send a new card for the part left, though the card stays open: Try it is now told what is left (`try-step.ts`).

### Seen, not changed

- The second Build did not run `check-docs --changed`, though told to before `ready`.
- The words Bolt reads grew by about 120, not 100 (run file's own figures: 95 + 25).

## Change list for Build

1. "This computer" board: a noticed fault cannot become a card from a factory copy. In the copy, `card new … --found-while N` answers "Cards from local come later" (no `board.json` there); with `board.json` it answers "There is no card #N" (`factory/kobble/cards/` is git-ignored, so the copy has none), and without `--found-while` it would write into the copy and vanish with it. Make the `card` command in a factory copy use the project's own board, with a test from a real worktree. The "Later" line above about the merge is wrong: the file is ignored.

### Change list, done

1. `card` commands in a factory copy now use the project's board when it is kept on this computer (`cards/project-board.ts`, `cardsHere` in `cards/command.ts`). The test `card-in-copy.test.ts` failed with "Cards from local come later" first, and passes with the factory at the top and in a subfolder. Also run through the real command line on a scratch project: the card landed in the project's Backlog and nothing was written in the copy. The GitHub path is unchanged (its `board.json` comes with the copy) and was not tried against GitHub. A real Bolt making such a card was not run again.

