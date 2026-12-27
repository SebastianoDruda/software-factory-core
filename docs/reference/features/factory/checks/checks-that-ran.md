# Which checks run for a change, and what a card says when none did

[Knowledge base](../../../../index.md) · [Reference](../../../index.md) · [Features](../../index.md) · [All tests](factory-checks.md)

**Type:** Reference · Answers: which products' checks does a change run, how do shared folders count, and what does a card say when no check ran?

[All tests](factory-checks.md) runs the `verify` command of every product that
has a changed file in its folder, or in a folder it also checks. When no
command matches, the card says that no checks ran, never that they passed.

## Which products are checked

A product can name more in its `alsoChecks` setting: folders or
single files, from the project's top, whose change its `verify` checks too.
Shared packages it builds on are the usual case. `"."` means all of the
project. Without `alsoChecks`, only the product's own folder counts.

The hook before a push (`software-factory verify --pushed`) reads the same
setting.

## The factory's own checks

These run too, whether or not a product's check does:

| Check           | Red when                                                                |
| --------------- | ----------------------------------------------------------------------- |
| Libraries       | the branch adds a package that no table names, for a product it changed |
| Your extensions | a changed team extension would not load                                 |
| Knowledge base  | its shape, pages or links are wrong                                     |
| Records         | a new file under `runs/` is not named after the card                    |
| Mocks           | a prototype's mocks are still in the branch                             |

A table names a package in its Library column: the kit's, or the one under `## Libraries` in
the product's blueprint (in `BLUEPRINT.md`, or on a page of the product's
folder it links to). A family such as `@scope/*` counts only
in backticks.

## When no check ran

This happens when the changed files are in no product, or their products have
no `verify` command. The card says which of the two, and what to add to
the product's settings.

| Where                            | What the card says                                            |
| -------------------------------- | ------------------------------------------------------------- |
| Ready for review                 | "Built, but no checks ran (why): … is ready for your review." |
| Merged, or could not be merged   | "Built, but no checks ran (why)"                              |
| Main brought into a pull request | "no checks ran on it (why)"                                   |

A card that [Mimic](feature-check.md) says works can still be merged without
checks. The short labels "Ready for review" and "Merged by itself" never say
that checks passed; the note's own text says what the checks did.

## Kobble's own checks

Kobble's products are the server and the page. The server's `verify` runs all
of `npm run verify:all`, and its `alsoChecks` names the shared packages, the
page, `scripts`, `examples` and the root settings. A card that changes only
`docs/` or `factory/`, for example, runs no product's check, and says so.

## A check of parts

`verify` is one command, or a list of named parts that run side by side:

```json
"verify": [
  { "name": "tests", "command": "npm run test:coverage", "after": "build" },
  { "name": "lint", "command": "npm run lint" },
  { "name": "build", "command": "npm run build" }
]
```

- `after` names an earlier part in the list that must end first. Only a part
  that reads what another writes needs it.
- Put the longest free part first.
- All parts run to the end, and each red one is named with its own output.
- Half the computer's cores run at once, at least one and at most four.

A product changes to parts by writing this list; no upgrade does it. Products
made from a starter have parts already.

## For agents

| What                        | Where                                                                     |
| --------------------------- | ------------------------------------------------------------------------- |
| Which checks a change runs  | `checksFor` in `packages/server/src/extensions/factory/builder/checks.ts` |
| What counts as a change     | `builder/touches.ts`                                                      |
| The factory's own checks    | `builder/check-reports.ts`, `builder/record-named.ts`                     |
| Library tables              | `packages/kits/src/libraries.ts`                                          |
| The words when no check ran | `builder/no-checks.ts` (`uncheckedReason`, `builtWords`)                  |
| The runner of parts         | `packages/core/src/products/verify-parts.ts`                              |
| `software-factory verify`   | `packages/server/src/verify-command.ts`                                   |
| `--near` and `--long`       | `verify-near.ts`, `verify-long.ts`, `packages/core/src/products/`         |
| Kobble's parts              | `scripts/verify-all.mjs`                                                  |

- One runner of parts serves the factory, `software-factory verify` and the
  push hook.
- `software-factory verify` also falls back to a kit's usual check for a
  product without `verify`; All tests does not.
- The record check runs only for a single card, not for cards tested together.
- Kobble's `product.json` keeps one command until a release with parts builds
  Kobble. Its script runs two parts at once.
- Tests: `no-checks.test.ts`, `no-checks-said.test.ts`,
  `verify-also-checks.test.ts`, `check-parts.test.ts`, `library-check.test.ts`
  and `record-named.test.ts` in `packages/server/test/`, and
  `verify-parts.test.ts` in `packages/core/test/`.

A product's settings, such as `verify` and `alsoChecks`, are in its
`product.json`; its blueprint is `BLUEPRINT.md`.

**Why:** [a card says every check passes only when checks ran](../../../../decisions/0111-a-card-says-every-check-passes-only-when-checks-ran.md),
[checks side by side](../../../../decisions/1053-merging-does-not-hold-up-the-factory.md).
