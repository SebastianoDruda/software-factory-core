---
status: partly superseded by 1279
date: 2026-12-27
decision-makers: the maintainer
---

# A ticket is simple, and Sieve tries nothing out by itself

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

A ticket had six buttons, a try-out nobody asked for and a list above it of
what came of the last round. "Hand off" did not say to whom, or what happens
then.

## Considered Options

- Keep the buttons and explain them.
- One main button that says who does what, and little else.

## Decision Outcome

Chosen: the second. A ticket shows its description, what Sieve would do
(until [1376](1376-sieve-says-no-way-to-solve-it.md)) and
**Let Bolt fix it** (a wish: **Let Bolt build it**), with **Explore first**
beside it. Sieve tries a bug out only when somebody presses **Let Sieve try
it out**: this replaces its own queue after a round, and a clear bug is ready
for Bolt without having been seen ([1025](1025-nothing-leaves-signals-without-a-person.md)
still holds: a person presses). Next and Edit leave the page; what is built
first is ordered on the Factory page. The number beside Signals is the open
tickets only.

### Consequences

- Good: a person sees who does what before pressing, and can take it back
  while Bolt has not started.
- Bad: a bug may reach Bolt that nobody has seen. The card says so, and Bolt
  looks first.

### Confirmation

`ready.test.ts` and `try-out-sorting.test.ts`: a round tries nothing out, an
untried bug is ready and its card says so, and a card can be taken back.
