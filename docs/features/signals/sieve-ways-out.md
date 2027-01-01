# Sieve's ways out

[Knowledge base](../../index.md) · [Features](../index.md) · [Sieve](sieve.md)

**Type:** Reference · Answers: how does a ticket leave Signals, when is a bug ready for Bolt, and how is it taken back?

## The way out

Each ticket says how it leaves: **clear** (it breaks something agreed),
**easy** (one obvious answer) or **open** (two good answers). A clear or easy
ticket has **Let Bolt fix it** (a wish: **Let Bolt build it**); an open one
**Explore with Doodle**, until Doodle has prepared
[ways or a question](ways-to-pick.md) for it.

A ticket says what is wrong. What should be true instead and how to solve it
are not on it: Doodle and Bolt work them out from the problem and from what was
agreed, and ask when neither settles it
([by itself](sieve-by-itself.md),
[decision 1495](../../decisions/1495-a-ticket-says-the-problem.md)). Where a
clear ticket breaks something agreed, the card it is handed off as names the
place.

## When a bug is ready

A bug leaves by itself only where **Fix clear bugs** is on, by
[a rule of its own](sieve-by-itself.md#what-may-leave-without-a-person); else
it waits for a tap. A bug is **ready** for the one-press row
when code says so (`ready.ts`): clear, naming where it was agreed, on the
board, no card or exploration about it, never taken back, and not tried with
"Not seen" or being tried now. A try-out is not needed for a tap. When nobody
has seen the bug, the card says so and Bolt looks for it first.

Two or more ready ones without a plan are one row, "3 clear bugs, ready to
fix", with one **Let Bolt fix all 3**. It takes the bugs it shows when
pressed. Opened, it shows each bug, where what it breaks was agreed and its
own button; a tap on a bug opens its ticket.

## Take back

A card made from a ticket can be taken back while Bolt has not started on it:
at the ticket's place while the page is open, and under **Handed off and
finished**. The card goes to the Backlog as the ticket and leaves **Stuck** on
the Factory page, the issues closed into it are opened again, and the ticket is never counted as ready again. Signals
added to a card that was already there cannot be taken back. A double click
takes back one ticket: a press on another row's button at the same spot, within
half a second, does nothing (`one-press.ts`: Take back, Put back and a ticket's
Fix, Build or Explore).

A bug is **recurring** when a finished card fixed it and it is seen again in a
released version that holds the fix (`recurring.ts` checks the versions; a
report from an older one does not count). Ticket and card say so with the
earlier cards, the card asks Bolt to say first why the last fix did not hold,
and it gets the label `recurring` when it is handed off.
