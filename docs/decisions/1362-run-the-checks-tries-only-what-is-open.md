---
status: accepted
date: 2026-12-29
decision-makers: the maintainer
---

# Run the checks tries only what is open, and never merges

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

A card can reach Review with lines nobody tried: a change for one kind of
computer built on another, or something the copy lacked. To have them tried, the
owner had to send the card back to be built again. How does the owner have only
the open lines tried, on the computer where they are?

## Considered Options

- Send the card back to To do, to be built and tried again.
- A job of its own that runs Mimic on the open lines, where it is pressed.
- Send each line by itself to a computer that can try it.

## Decision Outcome

Chosen: a job of its own, [Run the checks](../features/factory/checks/run-the-checks.md).

- It builds nothing and Mimic changes no code.
- It never merges, also with Auto-merge on: the owner reads the new results
  first.
- It runs on the computer where it is pressed. Routing to the right computer is
  left out.
- Mimic says what a line needs from a short fixed list. The code does not search
  a line's words for it.
- What the owner tries themselves is marked as the owner's, never Mimic's.

### Consequences

- Good: a card for another kind of computer is finished without a new build.
- Bad: the pull request's description on the code host keeps the page from the
  build. The new page is on the card.
- Bad: pictures of such a run are not kept.

### Confirmation

`packages/server/test/open-lines.test.ts`.
