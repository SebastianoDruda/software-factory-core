---
status: accepted
date: 2026-12-28
decision-makers: the maintainer
---

# Kobble finds what a product reads, and checks it when that changes

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

A card added an error code to a backend's list. Two apps have a test that
reads this list and fails when a translation is missing. Only the products
with changed files were checked, so the card merged and main was broken for
both apps. `alsoChecks` can name such a file, but none of the project's eight
products did, and nothing said so. Of its last 116 merges with a product
change, 25 changed a file that a product nobody checked reads.

## Considered Options

- Each project writes `alsoChecks` and keeps it right.
- A product is checked whenever one it needs running (`dependsOn`) changes.
- Kobble finds in each product's files what they read outside its folder.

## Decision Outcome

Chosen: the third. It works in every factory with nothing to set up, and stays
right as the code changes. The second would have checked more in 36 of those
merges instead of 25, and in another project in 56 of 145 instead of 1.

- The product's `verify` runs in All tests and before a push, and it is said
  which file reads what.
- The tests that name a changed file count as near it, so the quick check
  finds such a fault a minute after the build.
- Files are found by their words, not by running them. A path in a comment
  counts too, which only runs a check more.
- `alsoChecks` stays, for what the files don't say.

### Consequences

- Good: a change to a shared file cannot break another product unseen.
- Bad: about one merge in five checks one or two products more in a project
  whose apps share a backend's files.
- Bad: a backend that answers differently, with no file changed that the app
  reads, is not found this way.

### Confirmation

`product-reads.test.ts` in `packages/core/test/` and
`verify-also-checks.test.ts` in `packages/server/test/`.
