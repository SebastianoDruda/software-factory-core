# An unreliable test

[Knowledge base](../../../../index.md) · [Reference](../../../index.md) · [Features](../../index.md) · [The Factory](../factory.md)

**Type:** Reference · Answers: what happens to a card when a test fails in a file it did not change?

The factory runs that test file again, alone. If it passes, the card goes on
and the test gets its own card in the Backlog. If it fails again, the check is
red.

## When this applies

All of these must be true:

- The product names a `testFile` command: a
  command for one test file, with `{file}` where its path goes.
- The failure is marked by a test runner as a failed test. A red linter or
  type check never counts.
- Every failed file is found, and the card changed none of them.
- Five files fail at most.

## What happens then

- The card's activity says the test is run again alone.
- The Backlog card is "Unreliable test: …". While one is open for a test, no
  second one is filed.
- With [parts](checks-that-ran.md#a-check-of-parts), only the part whose tests
  failed is excused, never another red part.

The whole check, or part, is excused. So a product whose `verify` is one
command should run its tests last: what comes after a failed test never ran.

## For agents

| What               | Where                                                          |
| ------------------ | -------------------------------------------------------------- |
| The rule and card  | `packages/server/src/extensions/factory/builder/unreliable.ts` |
| Where it is called | `checkOnce` in `builder/checks.ts`, before the check of main   |

- The marks read are those of Node's test runner, Vitest, Jest and Playwright
  (`failedTests`).
- Kobble's `scripts/verify-all.mjs` marks the test lines when another part is
  red too, so the whole check is not excused.
- Tests: `packages/server/test/unreliable.test.ts`.

The checks it is part of: [All tests](factory-checks.md).

`testFile` is under `commands` in the product's `product.json`.
