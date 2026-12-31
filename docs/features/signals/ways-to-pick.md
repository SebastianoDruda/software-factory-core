# What waits for you: a plan, ways or a question

[Knowledge base](../../index.md) · [Features](../index.md) · [Signals](signals.md)

**Type:** Reference · Answers: what has Doodle prepared on a ticket, what does the team do with it, and how are several tickets planned at the same time?

## Four kinds

Doodle prepares a ticket before anybody opens it, and says by how much is open
what the team gets ([decision 1568](../../decisions/1568-doodle-prepares-by-how-much-is-open.md)).
The row says what it needs:

| What is open                          | On the row            | In Doodle's box                                                |
| ------------------------------------- | --------------------- | -------------------------------------------------------------- |
| Nothing                               | **Let Bolt build it** | The plan with its sketch                                       |
| Which of two or three ways            | "Pick one of 3"       | The ways side by side, each sent to be built by its own button |
| The way, and one or two small details | "3 ways, 2 questions" | The way picked, its questions with the suggestion taken        |
| What the problem is                   | "Explore together"    | One question; its answer opens the exploration                 |

When unsure, Doodle takes the kind that asks more. The rules are words in
`packages/skills/guides/plan-ahead.md`; what it answers is checked in
`packages/core/src/kobble/ticket-plan.ts`.

A ticket always opens on its details first: what is wrong and what people
said, then Doodle's box. **Your own idea…** is on every ticket, also beside a
finished plan: it goes to Bolt as it is typed, or is explored with Doodle.

What the team picked goes on the card Bolt gets, with the ways not chosen, and
onto the exploration's board with every sketch. The row then says "With Bolt:
In the top corner", with **Undo** until Bolt has started; undone, the ticket is
as it was, with what was picked.

## The planning window

**Explore with Doodle** opens the exploration over the page, in a window that
is the Planning page made smaller: the same board, chat, **Plan**, **Drop** and
**Send it to be built**. It can be made as big as the whole page and back.
**Talk it through** on a waiting card and the field on the Docs page open it
too.

Several go on at once. Each has a tab that says how far it is: "Doodle is
drawing", "Asks you" or "Ready to build". Nothing jumps from one to another by
itself; while Doodle draws in one, its chat offers the next one that asks.
Hidden (× or Escape), Doodle goes on with all of them, a small bar at the
bottom of every page shows each, and so does the ticket's row. What was typed
in each stays until the page is loaded again.

The window is `extensions/explorations/planning-popup.tsx`, drawn over every
page through a page's `Over` (`lib/page-module.ts`). Pages open it with
`joinExploration` (`lib/join-exploration.ts`).
