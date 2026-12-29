# A red card

[Knowledge base](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: what happens to a card whose tests are red in the merge line?

A card whose tests are red goes straight to Bolt, who mends it in the card's
own copy, beside the line. The cards behind it are tested and merged
meanwhile.

1. Kobble merges main again and Bolt fixes what failed.
2. The [quick check](build-line.md#quick-check) runs, and with it the checks
   and test files that were red.
3. The card joins the line again, where all tests run on it. It never joins
   with the same code that was red: a fix that changes nothing sends it to
   Review.

Three rounds at most. A mend takes one of Bolt's places in **Cards at once**.
When none is free, or Claude's usage limit is reached, the card says "Red:
waiting for Bolt to fix the tests" and holds up nobody. **Stop** then takes it
out unmended, and its history says so. The card's history names what failed,
such as "Dead code: old-helper.ts".

Kobble names what failed from the output: single test files where the product
has a `testFile` command, the parts of a `verify` list, and its
[`quick` checks](checks/checks-that-ran.md#small-checks-of-the-whole-project).
Where it cannot name it, the whole `verify` counts as what failed, and the
line's own run is the one that says whether the fix worked.

## For agents

| What                               | Where (`packages/server/src/extensions/factory/builder/`) |
| ---------------------------------- | --------------------------------------------------------- |
| Mending a card beside the line     | `merge-mend.ts`, `merge-mends.ts`                         |
| What failed, and running only that | `failed-only.ts`                                          |

Tests: `merge-red.test.ts` and `failed-only.test.ts` in `packages/server/test/`.

**Why:** [a red card is mended beside the line](../../decisions/1293-a-red-card-is-mended-beside-the-line.md).
