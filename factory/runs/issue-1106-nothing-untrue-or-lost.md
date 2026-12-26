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

- A card made with `card new` from a factory copy whose board is kept on this computer is written into the copy's records: it reaches the board only when the branch merges (seen in the code, not tried).
- Suggestion for the core: the copy has no example settings file for `packages/server` and `packages/dashboard`.

Knowledge base: decision 1106 and the page `docs/reference/features/factory/nothing-untrue-or-lost.md`.
