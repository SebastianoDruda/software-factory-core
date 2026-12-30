---
status: accepted
date: 2026-12-29
decision-makers: the maintainer
---

# Sieve says no way to solve a ticket: that is Doodle's part

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

[1131](1131-sieve-says-what-it-would-do.md) had Sieve add "What I'd do" to a
ticket that can be handed off. That was before Doodle planned signals. Since
then the line mostly repeats the ticket's description, and two kobolds say how
to solve it.

## Considered Options

- Keep Sieve's line until Doodle's plan is there.
- Sieve says what is wrong and what should be true; Doodle alone says how.

## Decision Outcome

Chosen: the second (_no longer:_ a ticket says only what is wrong, not what
should be true, [1495](1495-a-ticket-says-the-problem.md)). No line, in its
place nothing, and Doodle and Bolt get no
suggestion of Sieve's. A line saved with a ticket before is ignored.

### Consequences

- Good: one place says how, and a ticket says each thing once.
- Bad: until Doodle's plan is there, a person handing off sees only the goal.

### Confirmation

`sieve-waiting.test.ts`: a clear or easy ticket needs no suggestion, and one
saved before reaches neither the ticket nor Doodle's prompt.
