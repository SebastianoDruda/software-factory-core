---
status: accepted
date: 2026-12-28
decision-makers: the maintainer
---

# What is tried has the real AI, as the product does

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

[0993](0993-kobble-closes-the-copies-it-starts.md) made the AI in a copy made
up unless how it behaves was what was tried. A made-up AI never finishes
reading or sorting, so a change could not be followed to the end.

## Considered Options

- Keep the switch.
- A made-up AI that answers.
- The real AI in every prototype and trial copy.

## Decision Outcome

Chosen: the real AI, with no switch. A trial works like the product. What uses
no AI asks none. Other outside services stay closed, as in 0993, and automated
tests keep their pretend AI.

### Consequences

- Good: a change can be followed to the end.
- Bad: trying an AI feature counts against the owner's usage, and the AI gets
  the copy's made-up data.
- Bad: a prototype gets the AI's settings of the owner's environment.

### Confirmation

`packages/server/test/closed-copy.test.ts`.
