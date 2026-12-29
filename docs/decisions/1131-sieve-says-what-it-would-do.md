---
status: superseded by 1376
date: 2026-12-27
decision-makers: the maintainer
---

# Sieve says what it would do on a ticket that can be handed off

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

[0921](0921-sieve-is-an-open-agent.md) had Sieve say what should be true and
never how to build it, so that no guess counted as agreed. A ticket ready to
hand off then said what is wrong, and the person pressing **Hand off** could
not tell what would happen.

## Considered Options

- Keep goals only.
- A plan at hand-off again.
- One plain line beside the goal, marked as a suggestion.

## Decision Outcome

Chosen: one line, "What I'd do", only on a clear or easy ticket. It is not
part of the ticket's text or its goal: it goes to the card as Sieve's
suggestion, and Bolt still plans the details, may choose better and says so.
A ticket to explore has none. When Sieve knows no good way it says that.
This replaces 0921's "never a way" for tickets ready to hand off only.

### Consequences

- Good: a person sees what would change before handing off.
- Bad: a builder may follow the suggestion without looking further.

### Confirmation

`sieve-would.test.ts`: the tool refuses a clear or easy ticket without it.
