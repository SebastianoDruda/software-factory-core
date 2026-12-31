---
status: accepted
date: 2026-12-31
decision-makers: the maintainer
---

# Doodle prepares a ticket by how much of it is open

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

Doodle planned the tickets with one obvious answer. Every other one waited as
**Explore with Doodle**: the person started from nothing, also where only one
choice was open. How does Kobble do more by itself without deciding for the
team what the product should be?

## Considered Options

- Doodle plans every ticket, and the team corrects the plan.
- Doodle drafts an exploration for every open ticket.
- What the team gets depends on how much is open: a plan, ways to pick from,
  ways with small questions, or one question that opens the exploration.

## Decision Outcome

Chosen: the third. Picking is quick where the ways are known, and a problem
nobody understands yet still gets talked about. When unsure, Doodle takes the
kind that asks more. Every ticket opens on its details and has room for an
idea of one's own, because the ways drawn may all be wrong.

The exploration opens over the page as the Planning page made smaller, with a
tab for each, so several tickets are planned side by side. This replaces the
chat that opened in Sprocket's window; what Sprocket itself hands to Doodle
stays there ([0062](0062-a-change-is-planned-in-sprockets-window.md)).

### Consequences

- Good: most open tickets need one tap or two.
- Bad: ways drawn first can narrow the team's thinking; the guide asks Doodle
  to look for a second problem behind the ticket before it draws.
- Bad: Doodle works on tickets nobody may open; at most three wait prepared.

### Confirmation

`ticket-ways.test.ts`, `ticket-box.test.ts` and `planning-popup.test.ts`, and a
run of the real Doodle on a made-up ticket.
