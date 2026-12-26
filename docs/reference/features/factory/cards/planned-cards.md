# Planned cards

[Knowledge base](../../../../index.md) · [Reference](../../../index.md) · [Features](../../index.md)

**Type:** Reference · Answers: what is a Planned card, who makes one, and how does the builder come to build it?

A **Planned** card is agreed work too big to build right now. It waits at the top
of To do, and the builder leaves it alone until you press **Let in**.

```mermaid
flowchart TD
  H[Hand-off over the team's limit] --> P[Planned, top of To do]
  P -->|Let in| T[To do]
  T --> B[Bolt builds it in its turn]
```

## On the board

Planned cards sit above the other To do cards, under "Agreed big work, kept back
until you let it in". Each shows its title, **Let in** and, when a hand-off wrote
one, its estimate. They are not in the column's count.

## Who makes one

- A [hand-off](../../planning/hand-off.md#the-hand-off) whose estimate can run
  over the team's limit.
- A person, by giving a card in To do the label `factory: planned`.

Planned is a label, not a column
([decision 0086](../../../../decisions/0086-one-page-per-stage.md)).

## For agents

| What               | Where                                                                |
| ------------------ | -------------------------------------------------------------------- |
| The label          | `packages/server/src/cards/cards.ts` (`PLANNED_LABEL`, `estimateOf`) |
| The builder's skip | `packages/server/src/extensions/factory/builder/decide.ts`           |
| Let in             | `builder/card-controls.ts`, `POST /api/work/let-in`                  |
| The page           | `packages/dashboard/src/extensions/factory/planned-cards.tsx`        |

The estimate is read from the card's "Estimate" line. A tracker that cannot take
labels off refuses **Let in**.
