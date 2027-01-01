# Sieve

[Knowledge base](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: how does Sieve go through what waits, what does it make of it, and what can the team do with a ticket?

## What it does

Signals is a **backlog of tickets**. A ticket is a title and free text in
markdown, with what people said below it, in a group. Sieve, the sorter
kobold, turns what waits into tickets by itself, and Doodle plans the clear
bugs and small wishes: [by itself](sieve-by-itself.md).
A ticket says what the problem is, close to what people reported: not what
should be true instead, and never how to build it
([decision 1495](../../decisions/1495-a-ticket-says-the-problem.md)).

Sieve is an open agent: a goal and tools, no fixed steps
([why](../../built/agents-as-a-core-and-texts.md),
[decision 0921](../../decisions/0921-sieve-is-an-open-agent.md)).

## Its files and tools

Its files ship in `packages/skills/sieve/`: `SKILL.md` (the goal),
`docs/` (`tickets.md`, `interviews.md`, `already-known.md`, `our-way.md`)
and `tools.md`. A project's `factory/sieve/` replaces a file of the same name
and adds new ones; an upgrade never touches it. `docs/our-way.md` is the
project's: when somebody corrects the same thing twice, Sieve adds a line
there. The **Sieve** button on the page shows these files, the tools and what
happened last time. It is for reading only: a team changes how Sieve works by
changing the files.

The tools (`sieve-mcp.ts`) are served to the run the way Doodle's board tools
are: list signals, list tickets, read, take out a signal, search, write
ticket, put away, remember. Sieve reads the product and changes nothing in it.
There is no tool to hand off, explore or dismiss: what leaves by itself is decided in code.

## Promises the tools keep, whatever the files say

- What people said is never changed. A quote taken out of a text must really
  be in it (spaces and line breaks aside).
- No signal is lost: it is on one ticket, put away with a reason, or still
  waiting.
- A ticket only Sieve wrote may be rewritten, renamed, joined, split or
  moved. Once a person has edited or moved it, Sieve only adds
  signals and offers other changes as a **Yes / No** suggestion.
- Nothing is put away without a reason, and it can be brought back.
- A clear way out names where it was agreed, or is refused.
- What people said never goes to the board.

Each signal is saved as it is placed. After **Stop**, a crash or a restart,
what is sorted stays and the rest waits. One round at a time; a run has 20
minutes.

## The number beside Signals

It is what waits for a person: the open tickets, and nothing else. Signals
Sieve has not gone through do not count; the page shows them as "4 new
signals". The sidebar, Home and the project picker show the same one
(`waitingCount` in `sorter-helpers.ts`).

## Giving a ticket to Bolt

How a ticket leaves, and when a bug is ready: see
[Sieve's ways out](sieve-ways-out.md).

## The page

- Head: the title, **Sieve** and **Add**; below it the source chips.
- One moving row that says what is done now and by whom (Sieve sorting or
  trying a bug, Doodle planning, a plan going to Bolt), with **Stop**, or at
  rest **Start now** and when it last sorted. While bugs only wait to be tried
  out, it says how many, and nothing on it moves.
- Two switches: **Sort and plan** and **Fix clear bugs**.
- The ready row; **Planned, waiting for you**; **With Bolt**, what went by
  itself. Then the other tickets, in groups, each with a name, an icon in its
  own colour and a count.
- A ticket is one row: its kind, title, one line (why it is where it is), a
  slim button with a kobold's face and dismiss. A planned one has one grey
  button and no ×. Opened: the description and **What people said**, with
  source and version, then Doodle's plan or the buttons.
- A ticket is dragged between groups and into another order; without a mouse,
  **Alt** with the arrow keys reorders.
- The **Sieve** button's panel also has a picture of the four ways, what came
  of the last round, with **What went where** folded (each signal can be moved
  to another ticket or back to waiting), and **Put these on the board** for
  things that are only on this computer.
- **Passed on and finished** is folded at the end, with **Put back** and
  **Take back** where they are still possible.

## Tickets on the board

A ticket is an issue on the team's board: see
[Sieve's tickets on the board](sieve-board.md).

## Buttons

- **Let Bolt fix it** (a wish: **Let Bolt build it**) moves the ticket to To
  do with its text, and Doodle's plan where there is one. Without a plan Bolt
  plans when building starts
  ([decision 0921](../../decisions/0921-sieve-is-an-open-agent.md)).
  **Add to #N** adds the signals to an open card as a comment.
- **Explore first** starts an exploration; a ticket with two good ways has
  **Explore with Doodle** as its only button.
- **Let Sieve try it out** (bugs only): see [the try-out](sieve-try-out.md).
- **Dismiss** asks why, then closes the ticket. Heard again later, it comes
  back saying when it was dismissed.
- A ticket given to Bolt stays where it was while the page is open, saying
  Bolt has it, with **Take back** until Bolt starts on the card.
- When only Kobble can fix it, the row says that its card
  [waits in Backlog](../factory/cards/ready-cards.md) instead, until the card
  leaves Backlog. A bug like that which went by itself is not under **With
  Bolt**; **Passed on and finished** says why it waits.

A ticket is not edited on the page; one edited before keeps its words, and
Sieve still does not rewrite it
([decision 1132](../../decisions/1132-a-ticket-is-simple.md)).

## Issues from the Backlog

A signal from the board's Backlog is an issue: see
[Sieve and the Backlog](sieve-backlog.md).

## Where it lives

`packages/server/src/extensions/signals/`: `sorter.ts`, `sieve-run.ts`,
`sieve-round.ts`, `sieve-mcp.ts`, `auto.ts` and
`rules.ts` (by itself) and `sieve-*.ts` (the tools), `sieve-folder.ts`,
`tickets.ts` and `ticket-text.ts` (the board), `ready.ts`, `recurring.ts`,
`arrange.ts`, `proposals.ts`;
the records `packages/core/src/kobble/sorting.ts` and `sort-schemas.ts`
(`signals/.sorting.json`); the page
`packages/dashboard/src/extensions/signals/`.

## Checked and not checked

Checked by tests: the run and the tools' refusals, tickets on a pretend board,
another computer's tickets, arranging, proposals, the buttons, what is ready,
taking back, recurring and the page's words. A round with the real AI over 40
made-up signals and a long interview was not clearly worse than the earlier
sorting. Not checked: how well Sieve judges a real team's signals.
