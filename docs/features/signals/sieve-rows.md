# A ticket in the list

[Knowledge base](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: what does a ticket offer without being opened, and what is Let Bolt fix all N?

Part of [Sieve](sieve.md). The rules for every list are in
[list](../../design/patterns/list.md) and [row actions](../../design/components/row-actions.md).

## What a ticket shows

One row: the round icon of its type, the title, one line (why it is where it
is; with a question, Doodle's face and the question), a slim button with a kobold's face and one word
(**Fix**, **Build** or **Explore**; its whole words are its name and show on
hover) and a small **X** for Dismiss, which asks why. A planned ticket has one
grey button with all its words and no X. A bug also shows what its
[try-out](sieve-try-out.md) found. A row opens in place (see [Sieve](sieve.md)).
On a phone only the face shows.

## Let Bolt fix all N

The [ready row](sieve-ways-out.md) gives several clear bugs to Bolt in one run
on the server, one after the other. When one cannot go, the others still go;
the page says why, and that ticket says it on its row until it goes.

## While it waits

Making a card takes a while, so the signal stays where it is:

- **Let Bolt fix it** reads **Giving it to Bolt…** with a spinner and the
  other buttons rest; **Dismiss** waits the same way, the X spinning. A ticket
  Bolt has stays in place; a dismissed one slides away.
- A failure says why and gives the buttons back, also when the team had left
  the page and came back.
- The server keeps what is being worked on (`working.ts`; `working` in
  `GET /api/kobble/signals`), so it shows after leaving and coming back, and a
  second press is refused: no card is made twice. It is kept in memory: a
  server stopped mid-way forgets it.
- **Explore** does not wait: the signal leaves as the exploration opens.

## Motion

A ticket dismissed or added to an open card slides away and the list closes
up, in a quarter second, once it is done; an explored one slides at the press. New cards
fade in; a group folds and unfolds in 200 ms. None of it moves under reduced
motion.

## Where it lives and what was checked

`packages/dashboard/src/extensions/signals/`: `thing-row.tsx`, `thing-words.tsx`, `thing-open.tsx`, `plan-*.tsx`,
`main-button.tsx`, `way-out.ts`, `ticket-group.tsx`, `use-handed.ts`,
`use-hand-off-all.ts`, `ready-row.tsx`, `use-asked-open.ts`,
`use-thing-act.ts`, `thing-leaving.tsx` and
`leaving.ts` (the slide away). Checked by tests: the way out and reordering
(`signals-arrange.test.ts`), waiting, refusal, failure and handing off several
(`sort-working.test.ts`), which tickets are ready
(`ready.test.ts`), which tickets slide away
(`signals-leaving.test.ts`). Looked at in the browser, not by a test: the rows,
folding, a phone's width. Not checked: a real GitHub board.

## Edits

A ticket is not edited on the page. An edit made before still reaches its
issue when the issue is not Sieve's to write (`issue-words.ts`).
