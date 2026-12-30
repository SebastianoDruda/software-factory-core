---
status: accepted
date: 2026-12-30
decision-makers: the maintainer
---

# A ticket says the problem, not what should be true

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

Sieve's tickets said what should be true, and the problem came second or not at
all. Somebody reading the list could not see what was wrong.

## Considered Options

- Keep the goal as the text and put the problem in the title.
- Title and text say the problem, close to what people reported.

## Decision Outcome

Chosen: the second, for bugs and wishes. This replaces the parts of
[0921](0921-sieve-is-an-open-agent.md) and
[1376](1376-sieve-says-no-way-to-solve-it.md) where a ticket says what should
be true. That Sieve never says how to solve it stays.

It is words in Sieve's, Doodle's and Bolt's guides, not a check in the code.
Doodle and Bolt work out what should happen from the problem and from what was
agreed, and ask when neither settles it. A clear ticket's agreed place goes on
the card it is handed off as.

### Consequences

- Good: the list shows what is wrong, in what people are saying.
- Bad: the goal is worked out later, so Doodle or Bolt may have to ask.
- Bad: tickets written before keep their words until they are reworded.
- Bad: a team's own `factory/sieve/docs/tickets.md` still replaces this rule.

### Confirmation

Runs of the real Sieve and Doodle on made-up signals (card #1495).
