---
status: accepted
date: 2026-12-08
decision-makers: the maintainer
---

# A new Kobble waits for the kobolds

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

Updates come by themselves (decision 0057): a new Kobble is merged,
pulled, installed, and the factory starts again on it. Starting again
closes every agent's turn. In Coval on 8 Dec the upgrade to 0.15.12 started
the factory again while the builder was on two cards: both builds were cut
off ("The conversation was closed", "Claude stopped (exit code 143)") and
the cards went to Backlog as stuck, waiting for the owner.

## Considered Options

- Start again at once, as before.
- Start again at once, and pick the cut-off cards up again afterwards.
- Wait until no kobold is at work; meanwhile the builder takes no new card.

## Decision Outcome

Chosen: wait. One Kobble serves several projects (decision 0089), and
starting again ends every project's factory, so one place decides for the
whole of Kobble (`packages/server/src/updates/restarts.ts`; card #1159,
27 Dec: an update in one project cut off two builds in another). It asks
every open project what is at work, holds every builder (no new card; the
ones under way go on), says on every project's page "The new Kobble starts
when the kobolds are done", with the projects and cards it waits for, and
looks again every ten seconds. Once nothing is at work in any project,
Kobble starts again. Updates that ask while it waits join the same restart.
Should starting again fail, the builders take cards again.

At work are: a turn of any agent, Claude or Codex; a card the builder builds
or merges; a card's "Try it" that starts or runs (until the owner decides or
it was unused for an hour); Sieve's try-out, also one waiting its turn;
Mimic's tests; an update installing and Kobble making its upgrade's pull
request. An extension says what it is doing with `atWork` in what `serve`
returns. A person's stop (Ctrl+C, the system's) waits for none of it.

Kobble starts again only when that brings a new version: the Kobble on disk
where its code is, the one that would be started, is another than the one
that runs. What another project's `package.json` pins says nothing about
that. Why it waits and why it starts again (which project's update, from
which version to which) is written to Kobble's log (first a file of its own,
`restarts.log`)
and to its window before it ends. Only the files named in
`packages/server/test/one-way-to-restart.test.ts` may end or restart the
process.

The hold is shown (card #539, 14 Dec: on Kobble's own factory it held new
cards for over half an hour with no sign anywhere): the Build page's state
carries `hold` (the cards it waits for, the running jobs, and the ones that
start after), the page says it in one quiet line at its top, and each To do
card the hold keeps waiting wears "Waits for the new Kobble". Both go when
the hold ends or the factory starts again.

### Consequences

- Good, because no work is cut off by an update, and no card is left stuck
  for the owner.
- Good, because the builder finishes the cards it is on instead of starting
  more, so the wait ends.
- Bad, because a long build (or a conversation left in a turn, or a card
  left running in "Try it") delays the new Kobble; it is not forced.
