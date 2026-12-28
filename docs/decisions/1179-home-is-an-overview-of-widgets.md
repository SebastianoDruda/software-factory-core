---
status: accepted
date: 2026-12-27
decision-makers: the maintainer
---

# Home is an overview of clear widgets

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

Home showed status lines, a list of what waits, reviews and the loop from
what comes in to what is done. One look did not say what a person has to do,
what is being explored or what the factory produced.

## Considered Options

- Keep the blocks and add numbers beside them.
- Widgets, each answering one question, that the team arranges.

## Decision Outcome

Chosen: widgets ([Home](../reference/features/everywhere/home.md)). From the
start: what needs you, open explorations, the factory's last seven days and
the last signals. More can be added, each half or full width.

The `status` and `reviews` blocks are gone: cards to review are rows of Needs
you, and a board that cannot be read is said at the top of Home. The loop
stays, to be added. An old `factory/home.json` still reads; nobody has to
change anything.

The numbers are counted from the code host's merged pull requests and
releases when asked, not recorded by the factory as things happen, so the
past is there from the first day.

### Consequences

- Good, because what waits is one list, and each row is done in one press.
- Good, because an extension brings its own widgets; Home imports none.
- Bad, because a team that used the reviews block finds its cards in Needs
  you instead.
- Bad, because counting from GitHub costs a few requests after each merge.
