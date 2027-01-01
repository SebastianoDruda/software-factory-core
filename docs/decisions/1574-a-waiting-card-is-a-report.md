---
status: accepted
date: 2026-12-31
decision-makers: the maintainer
---

# A card that waits for a person shows a report

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

What waited for the person stood in three boxes above the board (questions,
merges that stopped, stuck cards) and as words and buttons on the cards in
Review. Each said it differently, often in the AI's long words. How does a
person see at once what is theirs to do, and what is going on?

## Considered Options

- Keep the three boxes and shorten their words.
- One bar, and for every card a question with ready answers.
- One bar; a question only where an AI really asks one, else a report.

## Decision Outcome

Chosen: the third. One red bar, **Your turn**, holds every card on which
nothing happens until the person acts, and the card has no buttons elsewhere.
A finished card asks nothing, so answers to pick would pretend an AI waits for
them. Its window says what went through and what did not, and what Mimic
suggests, with the same buttons for every card.

Mimic writes these words: as it ends its try, and once more when a merge stops
on something only its log explains.

### Consequences

- Good: four states are left on the board: working, paused, your turn, works.
- Good: a paused card says why, and has **Resume** and **Back to To do**.
- Bad: a stopped merge costs a short run of the AI; without it the fixed
  sentence stays.
- Bad: Merge in that window does not ask twice, so what is open has to be
  readable there.

### Confirmation

`your-turn.test.ts`, `card-stopped.test.ts` and `halt-told.test.ts`, and a run
of the real Mimic on a stopped merge.
