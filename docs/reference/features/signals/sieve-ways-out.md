# Sieve's ways out

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md) · [Sieve](sieve.md)

**Type:** Reference · Answers: how does a ticket leave Signals, what does Sieve say it would do, and when is a bug ready to hand off?

## The way out

Each ticket says how it leaves: **clear** (it breaks something agreed: handed
off), **easy** (one obvious answer: **Yes, do it**) or **open** (two good
answers: **Explore**).

A clear or easy ticket has one line above its **Hand off**, "What I'd do: …":
what would change for people, in plain words, naming no card. When Sieve knows
no good way it
says so and suggests exploring. A ticket to explore has none. The line goes to
the card as Sieve's suggestion, not part of the goal: Bolt plans the details
and may choose better. Sieve writes it again when it writes new words or a new
way; a person's edit of the words takes it away until Sieve goes through again.

## A clear bug waits for Hand off

Nothing leaves Signals without a person
([decision 1025](../../../decisions/1025-nothing-leaves-signals-without-a-person.md)).
Sieve tries bugs out by itself, which changes nothing in the product. A ticket
is **ready** when code says so (`ready.ts`): a clear bug that names where it was
agreed, the try-out has **seen** it, it is on the board, no card or exploration
is about it, and it was never taken back. A ticket somebody edited or put in
Next can be ready too.

The ready ones are one row, "3 bugs seen, ready to fix", with one **Hand off**
for all of them, only when there is at least one. It takes the bugs it shows
when pressed. Opened, it shows each bug, where what it breaks was agreed and its
own **Hand off**; a tap on a bug opens its ticket, with what the try-out saw.
The tickets stay in their groups too. A clear one that is not ready says why on
its row.

A bug that went to the factory by itself, before this, keeps its label
`auto-fix` and has **Take back** under **Handed off and finished**, while nobody
has started on the card. Taken back, it is a normal ticket with its own Hand
off, never in the ready row.

A bug is **recurring** when a finished card fixed it and it is seen again in a
released version that holds the fix (`recurring.ts` checks the versions; a
report from an older one does not count). Ticket and card say so with the
earlier cards, the card asks Bolt to say first why the last fix did not hold,
and it gets the label `recurring` when it is handed off.
