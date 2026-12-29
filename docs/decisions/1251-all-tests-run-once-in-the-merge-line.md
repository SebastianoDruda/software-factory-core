---
status: accepted
date: 2026-12-28
decision-makers: the maintainer
---

# All tests run once, in the merge line

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

Over three days and 70 cards, all tests ran about three times a card: 33 hours
before the merge line and 12 in it. A run took about 6 minutes alone and 11
with another beside it. Mimic sent 14 cards back, and each time the run before
it counted for nothing. Of 13 red runs with a readable cause, five were only
lint or format, five were not the card's fault, and three were real. How does a
card get through sooner, while main only ever holds tested code?

## Considered Options

- Keep all tests before Mimic ([decision 0115](0115-build-all-tests-try-it-merge.md)).
- Mimic right after Build, with nothing before it.
- A quick check, then Mimic, then all tests once in the merge line.

## Decision Outcome

Chosen: the third. **Build → Quick check → Mimic tries it → All tests → Merge.**

- The quick check is the tests near the change, the types, and lint and format
  of the changed files. It keeps Mimic from trying what is plainly broken. All
  tests run in its place when it cannot say enough, or when the code host
  cannot merge.
- All tests run in the merge line, for the cards that wait there together. A
  red group goes on in halves, so the good cards merge and one goes to Bolt.
- A red card alone lets the others go first, once, before Bolt fixes it. It
  gets three rounds there, as it did before Mimic. Since
  [decision 1293](1293-a-red-card-is-mended-beside-the-line.md) it is mended
  beside the line at once.
- A check that got heavier gets a card of its own: nobody waits in the line for
  it.

This changes the order of decision 0115, which had moved the tests before Mimic
because cards were tried and then found red. There was no quick check then, and
no testing together. What it says about never testing the same code twice stays,
and so does "only code that passed all tests with the newest main is merged"
([decision 1163](1163-tests-run-where-they-find-something.md)).

### Consequences

- Good: about one full run a card instead of three, and fewer side by side.
- Bad: a fault far from the change shows after Mimic tried the card. Bolt's fix
  is tested, but Mimic does not try the card again.
- Bad: a card in Review is not fully tested yet, and says so. Merged on the
  code host's own page, it skips all tests.
- Bad: a team's own step placed after **All tests** is not walked in a build.

### Confirmation

`four-steps.test.ts`, `flow-drawing.test.ts`, `merge-group.test.ts` and
`quick-checks.test.ts` in `packages/server/test/`.
