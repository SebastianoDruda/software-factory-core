---
status: accepted
date: 2026-12-27
decision-makers: the maintainer
---

# A hand-off is one card in the chat that changes

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

A hand-off was quiet: only a busy button, then one grey line. It takes a
minute or two, longer than the 60 seconds an agent waited for a tool, so a
hand-off that worked was told as failed, and the line under those words said
the opposite. In Sprocket's window the button is often not there, so nothing
showed at all.

## Considered Options

- Keep it quiet and only wait longer for the tool.
- Show the steps of the hand-off.
- One card that says on its way, and then how it ended.

## Decision Outcome

Chosen: one card, with no steps ([quiet hand-off](../reference/features/planning/quiet-hand-off.md)).
`send` answers at once and the hand-off runs on; the card, not Doodle, says
whether it worked. In Sprocket's window the card stays until the person closes
it, which changes [decision 0062](0062-a-change-is-planned-in-sprockets-window.md)
("handed off, the bar says where the card is"). The same card is shown when
Sprocket hands a signal to the builder.

### Consequences

- Good, because what is true is in one place, also after the page is opened
  again.
- Good, because an agent no longer waits minutes for one answer.
- Bad, because a restart of Kobble in the middle shows the hand-off as failed,
  and the team presses Try again.
