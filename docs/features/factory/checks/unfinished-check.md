# A check that did not finish

[Knowledge base](../../../index.md) · [Features](../../index.md) · [The Factory](../factory.md)

**Type:** Reference · Answers: what does a red check say when it found nothing, because it was stopped or could not start?

A check that was stopped from outside, or could not start, has found nothing.
Its last line says so: in what Bolt is told and the card shows, in
`software-factory verify`, and in Kobble's own `npm run lint` and
`npm run verify:all`.

| Last line                                                  | What it means                                                  |
| ---------------------------------------------------------- | -------------------------------------------------------------- |
| "did not finish: it was stopped from outside (`SIGKILL`)…" | something ended it, possibly because memory ran out            |
| "did not run: it could not be started (…)"                 | the computer could not start it, with the computer's own words |
| "did not finish: it crashed (`SIGABRT`)"                   | the program broke, as Node does out of its own memory          |

- The check is still red, and is not run again by itself.
- A check stopped after its time limit says only that.
- Kobble's own `npm run lint` also says when ESLint ended with an unusual code
  instead of findings.

## For agents

The sentence is `whyUnfinished` in `packages/core/src/how-it-ended.ts`, used by
`packages/server/src/checks/shell.ts`, `packages/server/src/verify-shells.ts`,
`scripts/lint.mjs` and `scripts/verify-all.mjs`. Test:
`packages/server/test/check-ended.test.ts`.
