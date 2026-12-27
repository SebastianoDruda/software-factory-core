# Sending an exploration to be built

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md) · [Explorations](explorations.md)

**Type:** Reference · Answers: what happens when a plan is sent to be built?

## The hand-off

**Send it to be built**: the Expert reads the plan next to the talk once
(`before-it-is-sent.md`) and looks for what the builder would have to guess
that people would notice, and for what nobody ever said. Nothing found: it
goes. Something found: one short message, with **Let's settle it** and **Let
Bolt decide**. The second writes what is open into the plan as left to Bolt, never asked
again, and sends. The same plan sent again means the same. When the Expert cannot run,
the message says so and the plan can still be sent. `kobble hand-off` prints
what it found; the same command again means Let Bolt decide.

Once sent, the page keeps Plan, Doodle and Expert, and its board and plan are
read only; a running app shows its last picture, as on the ticket. Then:

1. The plan is the ticket: the one the exploration came from, moved to
   **To do**, or a new one. The board on the ticket is read only.
2. It reads the board again first and refuses when the agreement changed.
3. **The estimate** is a range from the last 30 cards Bolt built
   (`past-builds.ts`). Over the team's limit (Settings › AI models, Builder,
   "Ask before long cards") the card is made **Planned**
   ([planned cards](../factory/cards/planned-cards.md)). Only when the team asks to split it,
   two to five parts, each its own card and pull request (`split.ts`).
4. The card carries the label `explored: <title>` and, until the hand-off is
   done, `factory: hand-off not finished`
   ([unfinished hand-off](unfinished-hand-off.md)). `handoff.md` keeps a copy.
5. The exploration keeps the card's number and closes. The prototype's copy is
   removed; its branch stays and the builder starts from it
   ([decision 0003](../../../decisions/0003-build-from-the-agreed-prototype.md)).

The team sees how it goes on one card in the chat
([quiet hand-off](quiet-hand-off.md)). See also
[agreed reaches the builder](agreed-reaches-builder.md).
