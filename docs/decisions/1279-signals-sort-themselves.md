---
status: partly superseded by 1327
date: 2026-12-29
decision-makers: the maintainer
---

# Signals sort themselves, and Doodle plans clear bugs and small wishes

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

New signals waited until somebody pressed **Go through them**, then each
ticket waited for another press, and Bolt began by planning what was often
obvious. A team that did not look at Signals for a week found a week of
unsorted words.

## Considered Options

- Keep everything behind a press.
- Sort and plan by itself, but send nothing to be built.
- Sort and plan by itself, and let clear bugs go to Bolt where the team has
  switched it on.

## Decision Outcome

Chosen: the third.

- **Sieve starts by itself**, ten minutes after the last new signal, or on
  **Start now**. **Sort and plan** is on at first; it is a switch.
- **Four ways**, and when unsure the more careful one: known already; breaks
  something agreed; small, with one obvious answer; really open.
- **Doodle plans** clear bugs and small wishes, with a picture where there is
  something to draw, and asks a few quick questions where only a person can
  decide. At most five planned wishes wait at a time.
- **Fix clear bugs** is off at first. On, a clear bug that Sieve saw happen,
  planned without questions, goes to Bolt by itself and can be taken back
  until Bolt starts. An issue somebody else wrote, or a ticket a person had a
  hand in, never does.
- What may leave without a person is decided in code (`rules.ts`), never in
  text a team can change.

This replaces [0052](0052-sieve-goes-through-them-when-asked.md) (Sieve only
when asked), [1025](1025-nothing-leaves-signals-without-a-person.md) for clear
bugs where the switch is on, and the part of
[1132](1132-a-ticket-is-simple.md) by which Sieve tries nothing out by itself.

### Consequences

- Good: what is obvious is planned when the team looks, one tap from built.
- Bad: sorting and planning use the AI with nobody watching. At the AI's usage
  limit everything stops, keeps what is done and goes on after the reset.

### Confirmation

`auto.test.ts`: when it starts, what is planned, what leaves by itself and what
never does, the five wishes, questions, dropping a plan and the usage limit.
