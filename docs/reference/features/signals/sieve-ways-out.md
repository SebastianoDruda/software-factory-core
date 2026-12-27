# Sieve's ways out

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md) · [Sieve](sieve.md)

**Type:** Reference · Answers: how does a ticket leave Signals, what does Sieve say it would do, when is a bug ready for Bolt, and how is it taken back?

## The way out

Each ticket says how it leaves: **clear** (it breaks something agreed),
**easy** (one obvious answer) or **open** (two good answers). A clear or easy
ticket has **Let Bolt fix it** (a wish: **Let Bolt build it**); an open one
**Explore with Doodle**.

A clear or easy ticket has one line under its description, "What I'd do: …":
what would change for people, in plain words, naming no card. When Sieve knows
no good way it says so and suggests exploring. A ticket to explore has none.
The line goes to the card as Sieve's suggestion, not part of the goal: Bolt
plans the details and may choose better. Sieve writes it again when it writes
new words or a new way. A ticket from before the line existed gets it when
somebody presses **Go through them**.

## A clear bug waits for a person

Nothing leaves Signals without a person
([decision 1025](../../../decisions/1025-nothing-leaves-signals-without-a-person.md)).
A bug is **ready** when code says so (`ready.ts`): clear, naming where it was
agreed, on the board, no card or exploration about it, never taken back, and
not tried with "Not seen" or being tried now. A try-out is not needed. When
nobody has seen the bug, the card says so and Bolt looks for it first.

Two or more ready ones are one row, "3 clear bugs, ready to fix", with one
**Let Bolt fix all 3**. It takes the bugs it shows when pressed. Opened, it
shows each bug, where what it breaks was agreed and its own button; a tap on a
bug opens its ticket. The tickets stay in their groups too.

## Take back

A card made from a ticket can be taken back while Bolt has not started on it:
at the ticket's place while the page is open, and under **Handed off and
finished**. The card goes to the Backlog as the ticket, the issues closed into
it are opened again, and the ticket is never counted as ready again. Signals
added to a card that was already there cannot be taken back.

A bug is **recurring** when a finished card fixed it and it is seen again in a
released version that holds the fix (`recurring.ts` checks the versions; a
report from an older one does not count). Ticket and card say so with the
earlier cards, the card asks Bolt to say first why the last fix did not hold,
and it gets the label `recurring` when it is handed off.
