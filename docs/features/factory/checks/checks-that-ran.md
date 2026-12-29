# Which checks run for a change, and what a card says when none did

[Knowledge base](../../../index.md) · [Features](../../index.md) · [All tests](factory-checks.md)

**Type:** Reference · Answers: which products' checks does a change run, how do shared folders count, and what does a card say when no check ran?

[All tests](factory-checks.md) runs the `verify` command of every product that
has a changed file in its folder, or in a file or folder it reads. When no
command matches, the card says that no checks ran, never that they passed.

## Which products are checked

A product is also checked when a file it reads in another folder changes: a
backend's list of error codes a phone app's test compares its translations
with, say.

Kobble finds these itself, in the product's code, tests and
settings: imports, shared packages, and paths that go up, such as
`../../backend/error-codes.json`.

The card says why: "Checking app too, as
test/words.test.ts reads backend/error-codes.json, which changed". A folder that
holds a whole product, such as `../backend`, does not count.

What the files don't say, such as a path put together while it runs, a
product names in its `alsoChecks` setting: folders or single files, from the
project's top. `"."` means all of the project.

The hook before a push (`software-factory verify --pushed`) does the same.

## The factory's own checks

These run too, whether or not a product's check does:

| Check           | Red when                                                                |
| --------------- | ----------------------------------------------------------------------- |
| Libraries       | the branch adds a package that no table names, for a product it changed |
| Your extensions | a changed team extension would not load                                 |
| Knowledge base  | its shape, pages or links are wrong                                     |
| Records         | a new file under `runs/` is not named after the card                    |
| Mocks           | a prototype's mocks are still in the branch                             |

A record is new when the main branch has never held it: one that a revert took
back and the card brings back keeps the earlier card's name.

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

## Small checks of the whole project

A product can name checks that look at the whole project and take seconds, such
as dead code or import borders, in its `product.json`:

```json
"commands": {
  "quick": [{ "name": "dead code", "command": "npm run deadcode" }]
}
```

- Each runs in the product's folder, in the
  [quick check](../build-line.md#quick-check) and `verify --near`, whatever
  changed.
- Name only what `verify` runs too: All tests does not run the list.
- A product without the list is checked as before.

Kobble's server names dead code, the borders of both halves, records, docs and
docs-follow.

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
| What a product reads        | `packages/core/src/products/product-reads.ts`                             |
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
  `verify-parts.test.ts` and `product-reads.test.ts` in `packages/core/test/`.

A product's settings, such as `verify` and `alsoChecks`, are in its
`product.json`; its blueprint is `BLUEPRINT.md`.

**Why:** [Kobble finds what a product reads](../../../decisions/1266-kobble-finds-what-a-product-reads.md),
[a card says every check passes only when checks ran](../../../decisions/0111-a-card-says-every-check-passes-only-when-checks-ran.md),
[checks side by side](../../../decisions/1053-merging-does-not-hold-up-the-factory.md).
